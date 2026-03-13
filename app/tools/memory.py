from typing import List, Dict, Any
from pydantic import BaseModel, Field
from sqlalchemy import select, delete
from app.models import MemoryFact
from app.tools.base import ToolContext, registry

class MemoryUpsertArgs(BaseModel):
    key: str = Field(..., description="Key of the fact")
    value: str = Field(..., description="Value of the fact")

async def memory_upsert(ctx: ToolContext, key: str, value: str) -> Dict[str, str]:
    stmt = select(MemoryFact).where(MemoryFact.user_id == ctx.user_id, MemoryFact.key == key)
    fact = ctx.db.execute(stmt).scalar_one_or_none()
    
    if fact:
        fact.value = value
    else:
        fact = MemoryFact(user_id=ctx.user_id, key=key, value=value)
        ctx.db.add(fact)
    
    ctx.db.commit()
    return {"status": "success", "message": f"Fact '{key}' saved."}

class MemoryDeleteArgs(BaseModel):
    key: str = Field(..., description="Key of the fact to delete")

async def memory_delete(ctx: ToolContext, key: str) -> Dict[str, str]:
    stmt = delete(MemoryFact).where(MemoryFact.user_id == ctx.user_id, MemoryFact.key == key)
    result = ctx.db.execute(stmt)
    ctx.db.commit()
    
    if result.rowcount > 0:
        return {"status": "success", "message": f"Fact '{key}' deleted."}
    return {"status": "error", "message": f"Fact '{key}' not found."}

class MemoryListArgs(BaseModel):
    pass

async def memory_list(ctx: ToolContext) -> List[Dict[str, str]]:
    stmt = select(MemoryFact).where(MemoryFact.user_id == ctx.user_id)
    facts = ctx.db.execute(stmt).scalars().all()
    return [{"key": f.key, "value": f.value} for f in facts]

class MemoryTool:
    def __init__(self, name, description, args_schema, handler):
        self.name = name
        self.description = description
        self.args_schema = args_schema
        self.handler = handler
    async def __call__(self, ctx, **kwargs):
        return await self.handler(ctx, **kwargs)

registry.register(MemoryTool("memory_upsert", "Save or update a key-value fact about the user", MemoryUpsertArgs, memory_upsert))
registry.register(MemoryTool("memory_delete", "Delete a fact by key", MemoryDeleteArgs, memory_delete))
registry.register(MemoryTool("memory_list", "Get all saved facts about the user", MemoryListArgs, memory_list))
