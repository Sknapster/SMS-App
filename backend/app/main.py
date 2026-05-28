from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import ensure_indexes, messages
from .routes import messages as messages_routes
from .routes import expenses as expenses_routes
from .routes import settings as settings_routes
from .routes import admin as admin_routes
from .classifier import classify
from .seed import SEED_MESSAGES
from .models import Message


@asynccontextmanager
async def lifespan(_: FastAPI):
    await ensure_indexes()
    # Auto-seed empty DB so the app is usable on first run
    if await messages.count_documents({}) == 0:
        docs = []
        for s in SEED_MESSAGES:
            enrich = classify(s["sender"], s["body"])
            docs.append(Message(
                sender=s["sender"], body=s["body"],
                timestamp=s["timestamp"], **enrich,
            ).model_dump())
        if docs:
            await messages.insert_many(docs)
    yield


app = FastAPI(title="Messages+ API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(messages_routes.router)
app.include_router(expenses_routes.router)
app.include_router(settings_routes.router)
app.include_router(admin_routes.router)


@app.get("/")
async def root():
    return {"name": "Messages+ API", "version": "0.1.0", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"ok": True}
