from aiogram.types import ReplyKeyboardMarkup, KeyboardButton, WebAppInfo
from aiogram.utils.keyboard import ReplyKeyboardBuilder
from app.config import settings

def get_main_menu_keyboard() -> ReplyKeyboardMarkup:
    builder = ReplyKeyboardBuilder()
    builder.row(KeyboardButton(text="🌅 Старт дня"), KeyboardButton(text="👤 Мой профиль"))
    builder.row(KeyboardButton(text="💬 Чат"), KeyboardButton(text="📝 Сделать заметку"))
    builder.row(KeyboardButton(text="📱 Открыть Mini App", web_app=WebAppInfo(url=settings.TMA_URL)))
    
    return builder.as_markup(resize_keyboard=True)

def get_back_menu_keyboard() -> ReplyKeyboardMarkup:
    builder = ReplyKeyboardBuilder()
    builder.row(KeyboardButton(text="⬅️ Назад в меню"))
    return builder.as_markup(resize_keyboard=True)

def get_profile_menu_keyboard() -> ReplyKeyboardMarkup:
    builder = ReplyKeyboardBuilder()
    builder.row(KeyboardButton(text="📋 Моя биография"), KeyboardButton(text="🧠 Моя память"))
    builder.row(KeyboardButton(text="📔 Заметки сегодня"), KeyboardButton(text="❓ Помощь"))
    builder.row(KeyboardButton(text="🔙 В главное меню"))
    return builder.as_markup(resize_keyboard=True)
