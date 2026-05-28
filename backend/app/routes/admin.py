from fastapi import APIRouter
from ..db import messages
from ..classifier import classify
from ..seed import SEED_MESSAGES
from ..models import Message

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/seed")
async def seed():
    """Wipe and reseed demo messages. Re-runs the classifier on each."""
    await messages.delete_many({})
    docs = []
    for s in SEED_MESSAGES:
        enrich = classify(s["sender"], s["body"])
        m = Message(
            sender=s["sender"],
            body=s["body"],
            timestamp=s["timestamp"],
            **enrich,
        )
        docs.append(m.model_dump())
    if docs:
        await messages.insert_many(docs)
    return {"inserted": len(docs)}


@router.post("/reclassify")
async def reclassify():
    """Re-run the classifier on every message (useful after rule updates)."""
    n = 0
    async for d in messages.find({}):
        enrich = classify(d["sender"], d["body"])
        await messages.update_one({"id": d["id"]}, {"$set": enrich})
        n += 1
    return {"updated": n}
