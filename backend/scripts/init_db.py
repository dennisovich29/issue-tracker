import asyncio
from app.core.db import engine, Base

# import all models so metadata is populated
from app.models import user, issue, comment  # noqa


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


if __name__ == "__main__":
    asyncio.run(init_db())
