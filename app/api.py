from fastapi import FastAPI, Depends, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel
from fastapi.staticfiles import StaticFiles
import os

from app.db import SessionLocal
from app.models import User, MemoryFact, Note, FocusSession, DayEntry, MessageHistory, CourseNote
from app.llm import call_llm
from app.prompts import SYSTEM_PROMPT, CHAT_INSTRUCTION, DUMP_INSTRUCTION, START_DAY_PROMPT, END_DAY_PROMPT, FOCUS_PROMPT

api = FastAPI(title="Daily Control API")

class ChatRequest(BaseModel):
    user_id: int
    message: str

class NoteRequest(BaseModel):
    user_id: int
    text: str

class CourseNoteRequest(BaseModel):
    user_id: int
    course_id: str
    lesson_id: int
    section_type: str
    selected_text: str
    user_comment: Optional[str] = None

class AskArtemiusRequest(BaseModel):
    user_id: int
    course_id: str
    lesson_id: int
    section_type: str
    selected_text: str
    user_comment: str

# Enable CORS for the webapp
api.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

webapp_path = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(__file__)), "webapp"))
print(f"DEBUG: Webapp path identified as: {webapp_path}")

if os.path.exists(webapp_path):
    print(f"DEBUG: Mounting /app for {webapp_path}")
    api.mount("/app", StaticFiles(directory=webapp_path, html=True), name="webapp")
else:
    print(f"CRITICAL: webapp_path DOES NOT EXIST: {webapp_path}")

@api.get("/debug-files")
async def debug_files():
    files = []
    if os.path.exists(webapp_path):
        for root, dirs, filenames in os.walk(webapp_path):
            for f in filenames:
                rel_path = os.path.relpath(os.path.join(root, f), webapp_path)
                files.append(rel_path)
    return {"webapp_path": webapp_path, "files": sorted(files)}

@api.get("/")
async def root_redirect():
    return RedirectResponse(url="/app/")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@api.get("/user/{user_id}")
async def get_user_data(user_id: int, db: Session = Depends(get_db)):
    print(f"DEBUG: Fetching data for user {user_id}")
    try:
        user = db.get(User, user_id)
        if not user:
            # Auto-create user for the webapp if they don't exist
            user = User(
                user_id=user_id, 
                bio="Новый ученик Neuro-Academy", 
                personal_info="Ученик, интересующийся AI",
                onboarded=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # Get memory facts
        stmt_facts = select(MemoryFact).where(MemoryFact.user_id == user_id)
        facts = db.execute(stmt_facts).scalars().all()
        
        # Get today's notes
        today_start = datetime.combine(date.today(), datetime.min.time())
        stmt_notes = select(Note).where(Note.user_id == user_id, Note.created_at >= today_start)
        notes = db.execute(stmt_notes).scalars().all()
        
        # Get course notes (all)
        stmt_course_notes = select(CourseNote).where(CourseNote.user_id == user_id)
        course_notes = db.execute(stmt_course_notes).scalars().all()
        
        # Get latest day entry
        stmt_day = select(DayEntry).where(DayEntry.user_id == user_id).order_by(desc(DayEntry.entry_date)).limit(1)
        day_entry = db.execute(stmt_day).scalar_one_or_none()

        # Combine notes
        all_notes = [{"text": n.raw_text, "time": n.created_at.isoformat(), "type": "standard"} for n in notes]
        for cn in course_notes:
            text = f"Урок {cn.lesson_id}: {cn.selected_text}"
            if cn.user_comment:
                text += f"\nКомментарий: {cn.user_comment}"
            all_notes.append({"text": text, "time": cn.created_at.isoformat(), "type": "course"})
        
        all_notes.sort(key=lambda x: x["time"], reverse=True)

        return {
            "bio": user.bio,
            "personal_info": user.personal_info,
            "facts": [{"key": f.key, "value": f.value} for f in facts],
            "notes": all_notes,
            "daily": {
                "energy": day_entry.energy if day_entry else 100,
                "money": day_entry.money if day_entry else "0",
            }
        }
    except Exception as e:
        print(f"CRITICAL ERROR in get_user_data: {e}")
        return {
            "bio": "Ошибка загрузки",
            "personal_info": "",
            "facts": [],
            "notes": [],
            "daily": {"energy": 0, "money": "0"}
        }

async def get_user_memory(user_id: int, db: Session) -> str:
    stmt = select(MemoryFact).where(MemoryFact.user_id == user_id)
    facts = db.execute(stmt).scalars().all()
    if not facts:
        return "Нет сохраненных фактов."
    return "\n".join([f"- {f.key}: {f.value}" for f in facts])

async def get_user_context(user_id: int, db: Session) -> str:
    user = db.get(User, user_id)
    if not user or not user.onboarded:
        return "Информация о пользователе отсутствует."
    return f"Биография: {user.bio}\nЛичная информация: {user.personal_info}"

@api.post("/chat")
async def api_chat(req: ChatRequest, db: Session = Depends(get_db)):
    # Re-using the logic from bot.py but for API
    user_id = req.user_id
    
    # Save user message
    db.add(MessageHistory(user_id=user_id, role="user", content=req.message))
    db.commit()

    # Get history
    stmt = select(MessageHistory).where(MessageHistory.user_id == user_id).order_by(desc(MessageHistory.created_at)).limit(12)
    history_objs = db.execute(stmt).scalars().all()
    history_objs.reverse()
    history = [{"role": h.role, "content": h.content} for h in history_objs]
    
    # Prompts
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    history.insert(0, {"role": "system", "content": system_msg})
    
    # Custom instruction
    history.append({"role": "system", "content": CHAT_INSTRUCTION})
    
    response_text = await call_llm(history, user_id, db)
    
    # Save assistant response
    db.add(MessageHistory(user_id=user_id, role="assistant", content=response_text))
    db.commit()
    
    return {"response": response_text}

@api.post("/note")
async def api_add_note(req: NoteRequest, db: Session = Depends(get_db)):
    # Similar to dump but direct note adding
    user_id = req.user_id
    
    # We use LLM to process the note as well, to keep styling consistent
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    
    history = [
        {"role": "system", "content": system_msg},
        {"role": "system", "content": DUMP_INSTRUCTION},
        {"role": "user", "content": req.text}
    ]
    
    response_text = await call_llm(history, user_id, db)
    return {"response": response_text}

@api.post("/start-day")
async def api_start_day(req: ChatRequest, db: Session = Depends(get_db)):
    user_id = req.user_id
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    
    history = [
        {"role": "system", "content": system_msg},
        {"role": "system", "content": f"ИНСТРУКЦИЯ: {START_DAY_PROMPT}"},
        {"role": "user", "content": req.message}
    ]
    
    response_text = await call_llm(history, user_id, db)
    return {"response": response_text}

@api.post("/end-day")
async def api_end_day(req: ChatRequest, db: Session = Depends(get_db)):
    user_id = req.user_id
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    
    history = [
        {"role": "system", "content": system_msg},
        {"role": "system", "content": f"ИНСТРУКЦИЯ: {END_DAY_PROMPT}"},
        {"role": "user", "content": req.message}
    ]
    
    response_text = await call_llm(history, user_id, db)
    return {"response": response_text}

@api.post("/focus")
async def api_focus(req: ChatRequest, db: Session = Depends(get_db)):
    user_id = req.user_id
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    
    history = [
        {"role": "system", "content": system_msg},
        {"role": "system", "content": f"ИНСТРУКЦИЯ: {FOCUS_PROMPT}"},
        {"role": "user", "content": req.message}
    ]
    
    response_text = await call_llm(history, user_id, db)
    return {"response": response_text}

@api.post("/course-note")
async def api_course_note(req: CourseNoteRequest, db: Session = Depends(get_db)):
    note = CourseNote(
        user_id=req.user_id,
        course_id=req.course_id,
        lesson_id=req.lesson_id,
        section_type=req.section_type,
        selected_text=req.selected_text,
        user_comment=req.user_comment
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return {"status": "ok", "note_id": note.id}

@api.post("/ask-artemius")
async def api_ask_artemius(req: AskArtemiusRequest, db: Session = Depends(get_db)):
    user_id = req.user_id
    memory = await get_user_memory(user_id, db)
    user_ctx = await get_user_context(user_id, db)
    system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_ctx)
    
    # Custom instruction instructing the LLM about the context
    instruction = (
        f"Пользователь выделил текст в курсе '{req.course_id}', урок {req.lesson_id} ({req.section_type}).\n"
        f"Выделенный текст: \"{req.selected_text}\"\n"
        f"Вопрос или комментарий пользователя: \"{req.user_comment}\"\n"
        "Ответь на вопрос пользователя, опираясь на контекст выделенного текста. "
        "Будь краток, полезен и дружелюбен."
    )
    
    history = [
        {"role": "system", "content": system_msg},
        {"role": "system", "content": instruction},
        {"role": "user", "content": req.user_comment}
    ]
    
    response_text = await call_llm(history, user_id, db)
    return {"response": response_text}

