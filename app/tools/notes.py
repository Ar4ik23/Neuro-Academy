from typing import List, Dict, Any, Optional
from datetime import date, datetime
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.models import Note
from app.tools.base import ToolContext, registry

class NotesAddArgs(BaseModel):
    raw_text: str = Field(..., description="The raw content of the note")

async def notes_add(ctx: ToolContext, raw_text: str) -> Dict[str, str]:
    note = Note(user_id=ctx.user_id, raw_text=raw_text)
    ctx.db.add(note)
    ctx.db.commit()
    return {"status": "success", "message": "Note added."}

class NotesListTodayArgs(BaseModel):
    pass

async def notes_list_today(ctx: ToolContext) -> List[Dict[str, Any]]:
    today_start = datetime.combine(date.today(), datetime.min.time())
    stmt = select(Note).where(Note.user_id == ctx.user_id, Note.created_at >= today_start)
    notes = ctx.db.execute(stmt).scalars().all()
    return [{"id": n.id, "text": n.raw_text, "created_at": n.created_at.isoformat()} for n in notes]

class NotesTool:
    def __init__(self, name, description, args_schema, handler):
        self.name = name
        self.description = description
        self.args_schema = args_schema
        self.handler = handler
    async def __call__(self, ctx, **kwargs):
        return await self.handler(ctx, **kwargs)

registry.register(NotesTool("notes_add", "Save a raw note or thought", NotesAddArgs, notes_add))
registry.register(NotesTool("notes_list_today", "List all notes saved today", NotesListTodayArgs, notes_list_today))
