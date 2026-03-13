import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, MemoryFact
from app.tools.base import ToolContext
from app.tools.memory import memory_upsert, memory_list, memory_delete

@pytest.fixture
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()

@pytest.mark.asyncio
async def test_memory_crud(db_session):
    ctx = ToolContext(user_id=123, db=db_session)
    
    # Create
    await memory_upsert(ctx, "test_key", "test_value")
    
    # List
    facts = await memory_list(ctx)
    assert len(facts) == 1
    assert facts[0]["key"] == "test_key"
    assert facts[0]["value"] == "test_value"
    
    # Delete
    await memory_delete(ctx, "test_key")
    facts = await memory_list(ctx)
    assert len(facts) == 0
