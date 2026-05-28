from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

client = AsyncIOMotorClient(settings.mongo_url)
db = client[settings.mongo_db]

messages = db["messages"]
prefs = db["preferences"]


async def ensure_indexes() -> None:
    await messages.create_index([("timestamp", -1)])
    await messages.create_index("category")
    await messages.create_index("sender")
    await messages.create_index("read")
