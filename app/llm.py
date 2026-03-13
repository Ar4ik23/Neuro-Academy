import json
import logging
import asyncio
from typing import List, Dict, Any, Optional
from openai import AsyncOpenAI
from app.config import settings
from app.tools.base import registry, ToolContext, Tool
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

async def call_llm(
    messages: List[Dict[str, str]],
    user_id: int,
    db: Session,
    retries: int = 2,
    timeout: float = 30.0
) -> str:
    ctx = ToolContext(user_id=user_id, db=db)
    tools = registry.get_openai_schemas()
    
    for attempt in range(retries + 1):
        try:
            response = await asyncio.wait_for(
                client.chat.completions.create(
                    model=settings.OPENAI_MODEL,
                    messages=messages,
                    functions=[t["function"] for t in tools] if tools else None,
                    function_call="auto" if tools else None,
                ),
                timeout=timeout
            )
            
            message = response.choices[0].message
            
            if message.function_call:
                func_name = message.function_call.name
                func_args = json.loads(message.function_call.arguments)
                
                tool = registry.get_tool(func_name)
                if tool:
                    logger.info(f"Calling tool {func_name} for user {user_id}")
                    result = await tool(ctx, **func_args)
                    
                    messages.append(message)
                    messages.append({
                        "role": "function",
                        "name": func_name,
                        "content": json.dumps(result, ensure_ascii=False)
                    })
                    
                    # Recursive call to get final text response after tool execution
                    return await call_llm(messages, user_id, db, retries, timeout)
            
            return message.content or ""
            
        except Exception as e:
            logger.error(f"LLM call error (attempt {attempt}): {e}")
            if attempt == retries:
                return f"Ошибка при обращении к ИИ: {e}"
            await asyncio.sleep(1)
    
    return "Не удалось получить ответ от ИИ."
