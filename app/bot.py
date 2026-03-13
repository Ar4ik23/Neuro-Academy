import asyncio
import logging
import time
from typing import Dict, List, Any
from aiogram import Bot, Dispatcher, types, F
from aiogram.filters import Command
from aiogram.types import Message
from sqlalchemy.orm import Session
from sqlalchemy import delete

from app.config import settings
from app.db import SessionLocal, init_db
from app.llm import call_llm
from app.prompts import SYSTEM_PROMPT, START_DAY_PROMPT, END_DAY_PROMPT, FOCUS_PROMPT, CHAT_INSTRUCTION, DUMP_INSTRUCTION
from app.models import MemoryFact, DayEntry, Note, FocusSession, MessageHistory, User
from app.tools.base import registry
from app.keyboards import get_main_menu_keyboard, get_back_menu_keyboard, get_profile_menu_keyboard
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup

# Registration of tools happen here
import app.tools

logger = logging.getLogger(__name__)

bot = Bot(token=settings.TELEGRAM_BOT_TOKEN)
dp = Dispatcher()

class OnboardingStates(StatesGroup):
    waiting_for_bio = State()
    waiting_for_info = State()

class MainStates(StatesGroup):
    chatting = State()
    noting = State()

# Simple rate limiting per user
last_request_time: Dict[int, float] = {}

def check_rate_limit(user_id: int) -> bool:
    now = time.time()
    last_time = last_request_time.get(user_id, 0)
    if now - last_time < 2.0:
        return False
    last_request_time[user_id] = now
    return True

async def get_user_memory(user_id: int, db: Session) -> str:
    from sqlalchemy import select
    stmt = select(MemoryFact).where(MemoryFact.user_id == user_id)
    facts = db.execute(stmt).scalars().all()
    if not facts:
        return "Нет сохраненных фактов."
    return "\n".join([f"- {f.key}: {f.value}" for f in facts])

async def get_user_context(user_id: int, db: Session) -> str:
    user = db.get(User, user_id)
    if not user or not user.onboarded:
        return "Информация о пользователе отсутствует (онбординг не завершен)."
    return f"Биография: {user.bio}\nЛичная информация: {user.personal_info}"

async def handle_llm_flow(message: Message, prompt_prefix: str = "", reply_markup=None):
    user_id = message.from_user.id
    if not check_rate_limit(user_id):
        await message.answer("Пожалуйста, не так быстро! (лимит 1 запрос в 2 сек)")
        return

    db = SessionLocal()
    try:
        from sqlalchemy import select, desc
        # Save user message
        user_content = f"{prompt_prefix}\n\n{message.text}" if prompt_prefix else message.text
        db.add(MessageHistory(user_id=user_id, role="user", content=user_content))
        db.commit()

        # Get history (last 12)
        stmt = select(MessageHistory).where(MessageHistory.user_id == user_id).order_by(desc(MessageHistory.created_at)).limit(12)
        history_objs = db.execute(stmt).scalars().all()
        # History objects are in desc order, reverse them for LLM
        history_objs.reverse()
        
        history = [{"role": h.role, "content": h.content} for h in history_objs]
        
        # Prepend system prompt
        memory = await get_user_memory(user_id, db)
        user_context = await get_user_context(user_id, db)
        system_msg = SYSTEM_PROMPT.format(memory_facts=memory, user_context=user_context)
        history.insert(0, {"role": "system", "content": system_msg})
        
        response_text = await call_llm(history, user_id, db)
        
        # Save assistant response
        db.add(MessageHistory(user_id=user_id, role="assistant", content=response_text))
        db.commit()
        
        await message.answer(response_text, reply_markup=reply_markup or get_main_menu_keyboard())
    finally:
        db.close()

@dp.message(Command("start"))
async def cmd_start(message: Message, state: FSMContext):
    user_id = message.from_user.id
    db = SessionLocal()
    try:
        user = db.get(User, user_id)
        if not user or not user.onboarded:
            if not user:
                db.add(User(user_id=user_id))
                db.commit()
            from app.prompts import ONBOARDING_BIO_PROMPT
            await message.answer(ONBOARDING_BIO_PROMPT)
            await state.set_state(OnboardingStates.waiting_for_bio)
            return

        await message.answer(
            "Привет! С возвращением в Daily Control Agent. Чем займемся сегодня?",
            reply_markup=get_main_menu_keyboard()
        )
    finally:
        db.close()

@dp.message(OnboardingStates.waiting_for_bio)
async def process_onboarding_bio(message: Message, state: FSMContext):
    db = SessionLocal()
    try:
        user = db.get(User, message.from_user.id)
        user.bio = message.text
        db.commit()
        from app.prompts import ONBOARDING_INFO_PROMPT
        await message.answer(ONBOARDING_INFO_PROMPT)
        await state.set_state(OnboardingStates.waiting_for_info)
    finally:
        db.close()

@dp.message(OnboardingStates.waiting_for_info)
async def process_onboarding_info(message: Message, state: FSMContext):
    db = SessionLocal()
    try:
        user = db.get(User, message.from_user.id)
        user.personal_info = message.text
        user.onboarded = True
        db.commit()
        await message.answer(
            "Принято! Теперь я знаю тебя лучше. Мы готовы к работе.",
            reply_markup=get_main_menu_keyboard()
        )
        await state.clear()
    finally:
        db.close()
@dp.message(F.text == "⬅️ Назад в меню")
@dp.message(F.text == "🔙 В главное меню")
async def back_to_main(message: Message, state: FSMContext):
    await state.clear()
    await message.answer("Возвращаемся в главное меню.", reply_markup=get_main_menu_keyboard())

@dp.message(Command("help"))
async def cmd_help(message: Message):
    help_text = (
        "Используй кнопки ниже для управления:\n"
        "🌅 *Старт дня* — опрос в начале дня\n"
        "💬 *Чат* — свободное общение с ИИ\n"
        "📝 *Сделать заметку* — сохранить мысль в дневник\n"
        "👤 *Мой профиль* — твои данные и настройки"
    )
    await message.answer(help_text, parse_mode="Markdown", reply_markup=get_main_menu_keyboard())

@dp.message(F.text == "💬 Чат")
async def cmd_chat(message: Message, state: FSMContext):
    await state.set_state(MainStates.chatting)
    await message.answer(
        "💬 *РЕЖИМ ЧАТА*\nТеперь ты можешь просто общаться со мной. Я буду отвечать как обычный помощник. О чем хочешь поговорить?",
        parse_mode="Markdown",
        reply_markup=get_back_menu_keyboard()
    )

@dp.message(F.text == "📝 Сделать заметку")
async def cmd_make_note(message: Message, state: FSMContext):
    await state.set_state(MainStates.noting)
    await message.answer(
        "📝 *РЕЖИМ ЗАМЕТКИ*\nНапиши свою мысль или событие, и я сохраню это в твой сегодняшний дневник.",
        parse_mode="Markdown",
        reply_markup=get_back_menu_keyboard()
    )

@dp.message(F.text == "🌅 Старт дня")
@dp.message(Command("startday"))
async def cmd_startday(message: Message):
    await handle_llm_flow(message, prompt_prefix=f"ИНСТРУКЦИЯ: {START_DAY_PROMPT}", reply_markup=get_back_menu_keyboard())

@dp.message(F.text == "📝 Заметка (Dump)")
@dp.message(Command("dump"))
async def cmd_dump(message: Message):
    if message.text == "📝 Заметка (Dump)":
        await message.answer("Просто напиши свою мысль в следующем сообщении, я её сохраню.", reply_markup=get_back_menu_keyboard())
    else:
        text = message.text.replace("/dump", "").strip()
        if not text:
            await message.answer("Напиши что-нибудь после /dump", reply_markup=get_back_menu_keyboard())
            return
        await handle_llm_flow(message, reply_markup=get_back_menu_keyboard())

@dp.message(F.text == "🎯 Фокус-сессия")
@dp.message(Command("focus"))
async def cmd_focus(message: Message):
    if message.text == "🎯 Фокус-сессия":
        await message.answer(FOCUS_PROMPT, reply_markup=get_back_menu_keyboard())
    else:
        text = message.text.replace("/focus", "").strip()
        if not text:
            await message.answer("Напиши задачу после /focus", reply_markup=get_back_menu_keyboard())
            return
        await handle_llm_flow(message, prompt_prefix=f"ИНСТРУКЦИЯ: {FOCUS_PROMPT}", reply_markup=get_back_menu_keyboard())

@dp.message(F.text == "🌙 Итоги дня")
@dp.message(Command("endday"))
async def cmd_endday(message: Message):
    await handle_llm_flow(message, prompt_prefix=f"ИНСТРУКЦИЯ: {END_DAY_PROMPT}", reply_markup=get_back_menu_keyboard())

@dp.message(F.text == "👤 Мой профиль")
@dp.message(Command("profile"))
async def cmd_profile(message: Message):
    await message.answer(
        "🗂 *МЕНЮ ПРОФИЛЯ*\nВыбери раздел ниже, чтобы увидеть информацию:",
        parse_mode="Markdown",
        reply_markup=get_profile_menu_keyboard()
    )

@dp.message(F.text == "📋 Моя биография")
async def profile_bio(message: Message):
    user_id = message.from_user.id
    db = SessionLocal()
    try:
        user = db.get(User, user_id)
        if user:
            text = f"👤 *БИОГРАФИЯ:*\n{user.bio}\n\nℹ️ *ЛИЧНАЯ ИНФО:*\n{user.personal_info}"
        else:
            text = "Нет данных. Пройдите /start для заполнения."
        await message.answer(text, parse_mode="Markdown", reply_markup=get_profile_menu_keyboard())
    finally:
        db.close()

@dp.message(F.text == "🧠 Моя память")
async def profile_memory(message: Message):
    user_id = message.from_user.id
    db = SessionLocal()
    try:
        memory = await get_user_memory(user_id, db)
        await message.answer(f"🧠 *ЗАПОМНЕННЫЕ ФАКТЫ:*\n{memory}", parse_mode="Markdown", reply_markup=get_profile_menu_keyboard())
    finally:
        db.close()

@dp.message(F.text == "📔 Заметки сегодня")
async def profile_notes(message: Message):
    user_id = message.from_user.id
    db = SessionLocal()
    try:
        from sqlalchemy import select
        from datetime import date, datetime
        today_start = datetime.combine(date.today(), datetime.min.time())
        stmt = select(Note).where(Note.user_id == user_id, Note.created_at >= today_start)
        notes = db.execute(stmt).scalars().all()
        
        if not notes:
            text = "За сегодня заметок ещё нет."
        else:
            text = "📔 *ЗАМЕТКИ ЗА СЕГОДНЯ:*\n" + "\n".join([f"- {n.raw_text}" for n in notes])
        
        await message.answer(text, parse_mode="Markdown", reply_markup=get_profile_menu_keyboard())
    finally:
        db.close()

@dp.message(F.text == "❓ Помощь")
async def profile_help(message: Message):
    help_text = (
        "❓ *СПРАВКА ПО ПРОФИЛЮ*\n\n"
        "📋 *Моя биография* — то, что вы рассказали о себе при старте.\n"
        "🧠 *Моя память* — важные факты, которые вы просили меня запомнить.\n"
        "📔 *Заметки сегодня* — все ваши записи (dump) за текущий день."
    )
    await message.answer(help_text, parse_mode="Markdown", reply_markup=get_profile_menu_keyboard())

@dp.message(F.text == "🧠 Запомнить факт")
@dp.message(Command("remember"))
async def cmd_remember(message: Message):
    if message.text == "🧠 Запомнить факт":
        await message.answer("Что мне нужно запомнить о тебе?", reply_markup=get_back_menu_keyboard())
    else:
        await handle_llm_flow(message, prompt_prefix="ИНСТРУКЦИЯ: Извлеки факт из этого текста и сохрани его через memory_upsert.", reply_markup=get_back_menu_keyboard())

@dp.message(Command("forget"))
async def cmd_forget(message: Message):
    key = message.text.replace("/forget", "").strip()
    if not key:
        await message.answer("Укажи ключ для удаления.", reply_markup=get_back_menu_keyboard())
        return
    await handle_llm_flow(message, prompt_prefix=f"ИНСТРУКЦИЯ: Удали факт с ключом '{key}' через memory_delete.", reply_markup=get_back_menu_keyboard())

@dp.message(F.text == "🧹 Очистить день")
@dp.message(Command("reset_today"))
async def cmd_reset_today(message: Message):
    user_id = message.from_user.id
    db = SessionLocal()
    try:
        from datetime import date, datetime
        today = date.today()
        today_start = datetime.combine(today, datetime.min.time())
        db.execute(delete(DayEntry).where(DayEntry.user_id == user_id, DayEntry.entry_date == today))
        db.execute(delete(Note).where(Note.user_id == user_id, Note.created_at >= today_start))
        db.execute(delete(FocusSession).where(FocusSession.user_id == user_id, FocusSession.started_at >= today_start))
        db.commit()
        await message.answer("Данные за сегодня удалены.", reply_markup=get_main_menu_keyboard())
    finally:
        db.close()

@dp.message(F.text == "❓ Помощь")
async def cmd_help_button(message: Message):
    await cmd_help(message)

@dp.message(F.text & ~F.text.startswith("/"))
async def handle_unstructured_message(message: Message, state: FSMContext):
    current_state = await state.get_state()
    
    if current_state == MainStates.chatting:
        # Обычный чат
        await handle_llm_flow(message, prompt_prefix=CHAT_INSTRUCTION, reply_markup=get_back_menu_keyboard())
    elif current_state == MainStates.noting:
        # Сохранение заметки
        await handle_llm_flow(
            message, 
            prompt_prefix=f"ИНСТРУКЦИЯ: Это заметка для дневника. Сохрани ее через notes_add и дай краткий подтверждающий ответ.\n{CHAT_INSTRUCTION}",
            reply_markup=get_back_menu_keyboard()
        )
    else:
        # По умолчанию трактуем как dump (если нет активного состояния)
        await handle_llm_flow(
            message, 
            prompt_prefix=DUMP_INSTRUCTION
        )

async def start_bot():
    init_db()
    logging.basicConfig(level=logging.INFO)
    logger.info("Starting bot...")
    await dp.start_polling(bot)
