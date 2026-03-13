import asyncio
import logging
import uvicorn
from app.db import init_db
from app.bot import start_bot
from app.api import api

async def run_api():
    config = uvicorn.Config(api, host="0.0.0.0", port=8000, log_level="info")
    server = uvicorn.Server(config)
    await server.serve()

async def main():
    init_db()
    # Run both the bot polling and the API server
    await asyncio.gather(
        start_bot(),
        run_api()
    )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        logging.info("Bot stopped.")
