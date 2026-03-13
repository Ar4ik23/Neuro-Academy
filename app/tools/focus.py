from typing import List, Dict, Any, Optional
from datetime import date, datetime
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.models import FocusSession
from app.tools.base import ToolContext, registry

class FocusCreateArgs(BaseModel):
    task_description: str = Field(..., description="What are you focusing on?")
    success_criteria: str = Field(..., description="How do we know it's done?")
    duration_minutes: int = Field(25, description="Duration in minutes (default 25)")

async def focus_create(ctx: ToolContext, task_description: str, success_criteria: str, duration_minutes: int = 25) -> Dict[str, str]:
    session = FocusSession(
        user_id=ctx.user_id,
        task_description=task_description,
        success_criteria=success_criteria,
        duration_minutes=duration_minutes
    )
    ctx.db.add(session)
    ctx.db.commit()
    return {"status": "success", "message": f"Focus session started: {task_description} for {duration_minutes}m."}

class FocusListTodayArgs(BaseModel):
    pass

async def focus_list_today(ctx: ToolContext) -> List[Dict[str, Any]]:
    today_start = datetime.combine(date.today(), datetime.min.time())
    stmt = select(FocusSession).where(FocusSession.user_id == ctx.user_id, FocusSession.started_at >= today_start)
    sessions = ctx.db.execute(stmt).scalars().all()
    return [{
        "id": s.id,
        "task": s.task_description,
        "criteria": s.success_criteria,
        "started_at": s.started_at.isoformat()
    } for s in sessions]

class FocusTool:
    def __init__(self, name, description, args_schema, handler):
        self.name = name
        self.description = description
        self.args_schema = args_schema
        self.handler = handler
    async def __call__(self, ctx, **kwargs):
        return await self.handler(ctx, **kwargs)

registry.register(FocusTool("focus_create", "Start a new focus session", FocusCreateArgs, focus_create))
registry.register(FocusTool("focus_list_today", "List focus sessions from today", FocusListTodayArgs, focus_list_today))
