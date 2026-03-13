import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, DayEntry
from app.tools.base import ToolContext
from app.tools.daily import daily_startday_save, daily_endday_save, daily_get_today

@pytest.fixture
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()

@pytest.mark.asyncio
async def test_daily_flow(db_session):
    ctx = ToolContext(user_id=123, db=db_session)
    
    # Start day
    await daily_startday_save(ctx, energy=8, money="500$", week_goal="Build bot", anxiety="Bugs")
    
    # Get today
    today_data = await daily_get_today(ctx)
    assert today_data["energy"] == 8
    assert today_data["week_goal"] == "Build bot"
    
    # End day
    await daily_endday_save(ctx, what_done="Finished MVP")
    
    today_data = await daily_get_today(ctx)
    assert today_data["what_done"] == "Finished MVP"
