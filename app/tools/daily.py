from typing import Optional, Dict, Any
from datetime import date
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.models import DayEntry
from app.tools.base import ToolContext, registry

class DailyStartArgs(BaseModel):
    energy: int = Field(..., ge=1, le=10, description="Energy level 1-10")
    money: str = Field(..., description="Money summary (e.g. '1000$')")
    week_goal: str = Field(..., description="Current goal for the week")
    anxiety: str = Field(..., description="What's worrying right now")

async def daily_startday_save(ctx: ToolContext, energy: int, money: str, week_goal: str, anxiety: str) -> Dict[str, str]:
    today = date.today()
    stmt = select(DayEntry).where(DayEntry.user_id == ctx.user_id, DayEntry.entry_date == today)
    entry = ctx.db.execute(stmt).scalar_one_or_none()
    
    if entry:
        entry.energy = energy
        entry.money = money
        entry.week_goal = week_goal
        entry.anxiety = anxiety
    else:
        entry = DayEntry(user_id=ctx.user_id, entry_date=today, energy=energy, money=money, week_goal=week_goal, anxiety=anxiety)
        ctx.db.add(entry)
    
    ctx.db.commit()
    return {"status": "success", "message": "Start of day data saved."}

class DailyEndArgs(BaseModel):
    what_done: str = Field(..., description="Summary of what was done today")

async def daily_endday_save(ctx: ToolContext, what_done: str) -> Dict[str, str]:
    today = date.today()
    stmt = select(DayEntry).where(DayEntry.user_id == ctx.user_id, DayEntry.entry_date == today)
    entry = ctx.db.execute(stmt).scalar_one_or_none()
    
    if not entry:
        entry = DayEntry(user_id=ctx.user_id, entry_date=today)
        ctx.db.add(entry)
    
    entry.what_done = what_done
    ctx.db.commit()
    return {"status": "success", "message": "End of day data saved."}

class DailyGetTodayArgs(BaseModel):
    pass

async def daily_get_today(ctx: ToolContext) -> Dict[str, Any]:
    today = date.today()
    stmt = select(DayEntry).where(DayEntry.user_id == ctx.user_id, DayEntry.entry_date == today)
    entry = ctx.db.execute(stmt).scalar_one_or_none()
    
    if entry:
        return {
            "energy": entry.energy,
            "money": entry.money,
            "week_goal": entry.week_goal,
            "anxiety": entry.anxiety,
            "what_done": entry.what_done
        }
    return {"message": "No entry for today yet."}

class DailyTool:
    def __init__(self, name, description, args_schema, handler):
        self.name = name
        self.description = description
        self.args_schema = args_schema
        self.handler = handler
    async def __call__(self, ctx, **kwargs):
        return await self.handler(ctx, **kwargs)

registry.register(DailyTool("daily_startday_save", "Save start of day metrics", DailyStartArgs, daily_startday_save))
registry.register(DailyTool("daily_endday_save", "Save end of day accomplishments", DailyEndArgs, daily_endday_save))
registry.register(DailyTool("daily_get_today", "Get today's entry data", DailyGetTodayArgs, daily_get_today))
