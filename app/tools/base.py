from typing import Any, Callable, Dict, Protocol, Type, Optional
from pydantic import BaseModel, Field

class ToolContext:
    def __init__(self, user_id: int, db: Any):
        self.user_id = user_id
        self.db = db

class Tool(Protocol):
    name: str
    description: str
    args_schema: Type[BaseModel]
    
    async def __call__(self, ctx: ToolContext, **kwargs) -> Any:
        ...

class ToolRegistry:
    def __init__(self):
        self.tools: Dict[str, Tool] = {}

    def register(self, tool: Tool):
        self.tools[tool.name] = tool

    def get_tool(self, name: str) -> Optional[Tool]:
        return self.tools.get(name)

    def get_openai_schemas(self):
        return [
            {
                "type": "function",
                "function": {
                    "name": t.name,
                    "description": t.description,
                    "parameters": t.args_schema.model_json_schema()
                }
            }
            for t in self.tools.values()
        ]

registry = ToolRegistry()
