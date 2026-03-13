import pytest
from app.tools.base import registry
import app.tools

def test_registry_has_all_tools():
    expected_tools = {
        "memory_upsert", "memory_list", "memory_delete",
        "daily_startday_save", "daily_get_today", "daily_endday_save",
        "notes_add", "notes_list_today",
        "focus_create", "focus_list_today"
    }
    registered_tools = set(registry.tools.keys())
    assert expected_tools.issubset(registered_tools)

def test_openai_schemas_format():
    schemas = registry.get_openai_schemas()
    assert len(schemas) > 0
    for schema in schemas:
        assert "type" in schema
        assert schema["type"] == "function"
        assert "function" in schema
        assert "name" in schema["function"]
        assert "parameters" in schema["function"]
