from datetime import datetime, timedelta, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query
from ..db import messages
from ..models import (
    Message, MessageCreate, MessageUpdate, ReplyRequest,
    Category, CategoryCount,
)
from ..classifier import classify
from ..config import settings

router = APIRouter(prefix="/messages", tags=["messages"])


def _doc_to_model(doc: dict) -> Message:
    doc.pop("_id", None)
    return Message(**doc)


@router.get("", response_model=List[Message])
async def list_messages(
    category: Optional[Category] = None,
    q: Optional[str] = None,
    limit: int = Query(200, le=500),
):
    query: dict = {}
    if category:
        query["category"] = category.value
    if q:
        query["$or"] = [
            {"body": {"$regex": q, "$options": "i"}},
            {"sender": {"$regex": q, "$options": "i"}},
        ]
    cursor = messages.find(query).sort("timestamp", -1).limit(limit)
    return [_doc_to_model(d) async for d in cursor]


@router.get("/counts", response_model=List[CategoryCount])
async def category_counts():
    pipeline = [
        {"$group": {
            "_id": "$category",
            "count": {"$sum": 1},
            "unread": {"$sum": {"$cond": [{"$eq": ["$read", False]}, 1, 0]}},
        }},
    ]
    out = []
    async for row in messages.aggregate(pipeline):
        out.append(CategoryCount(category=row["_id"], count=row["count"], unread=row["unread"]))
    # Add an "all" pseudo-category
    total = sum(c.count for c in out)
    unread = sum(c.unread for c in out)
    out.append(CategoryCount(category="all", count=total, unread=unread))
    return out


@router.get("/{msg_id}", response_model=Message)
async def get_message(msg_id: str):
    doc = await messages.find_one({"id": msg_id})
    if not doc:
        raise HTTPException(404, "Message not found")
    return _doc_to_model(doc)


@router.post("", response_model=Message, status_code=201)
async def create_message(payload: MessageCreate):
    """Simulates an inbound SMS — runs through the classifier."""
    enrich = classify(payload.sender, payload.body)
    msg = Message(
        sender=payload.sender,
        body=payload.body,
        timestamp=payload.timestamp or datetime.now(timezone.utc),
        **enrich,
    )
    await messages.insert_one(msg.model_dump())
    return msg


@router.patch("/{msg_id}", response_model=Message)
async def update_message(msg_id: str, payload: MessageUpdate):
    update = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not update:
        raise HTTPException(400, "No fields to update")
    res = await messages.find_one_and_update(
        {"id": msg_id}, {"$set": update}, return_document=True,
    )
    if not res:
        raise HTTPException(404, "Message not found")
    return _doc_to_model(res)


@router.post("/{msg_id}/read", response_model=Message)
async def mark_read(msg_id: str):
    return await update_message(msg_id, MessageUpdate(read=True))


@router.post("/{msg_id}/reply", response_model=Message)
async def reply(msg_id: str, payload: ReplyRequest):
    """Demo reply — creates an outgoing message back to the sender."""
    original = await messages.find_one({"id": msg_id})
    if not original:
        raise HTTPException(404, "Message not found")
    out = Message(
        sender=f"You → {original['sender']}",
        body=payload.body,
        timestamp=datetime.now(timezone.utc),
        read=True,
        category=Category(original.get("category", "personal")),
    )
    await messages.insert_one(out.model_dump())
    # Mark original as read
    await messages.update_one({"id": msg_id}, {"$set": {"read": True}})
    return out


@router.delete("/{msg_id}", status_code=204)
async def delete_message(msg_id: str):
    res = await messages.delete_one({"id": msg_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Message not found")


@router.post("/cleanup-otp")
async def cleanup_otp(days: Optional[int] = None):
    """Delete OTPs older than retention window (default 30 days)."""
    retention = days if days is not None else settings.otp_retention_days
    cutoff = datetime.now(timezone.utc) - timedelta(days=retention)
    res = await messages.delete_many({
        "category": Category.OTP.value,
        "timestamp": {"$lt": cutoff},
    })
    return {"deleted": res.deleted_count, "retention_days": retention}
