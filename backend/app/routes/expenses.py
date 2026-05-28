from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Query
from ..db import messages
from ..models import Message, ExpenseSummary, CategoryTotal, Category

router = APIRouter(prefix="/expenses", tags=["expenses"])


def _month_bounds(month: Optional[str]) -> tuple[datetime, datetime, str]:
    now = datetime.now(timezone.utc)
    if month:
        year, mon = (int(x) for x in month.split("-"))
    else:
        year, mon = now.year, now.month
    start = datetime(year, mon, 1, tzinfo=timezone.utc)
    if mon == 12:
        end = datetime(year + 1, 1, 1, tzinfo=timezone.utc)
    else:
        end = datetime(year, mon + 1, 1, tzinfo=timezone.utc)
    label = f"{year:04d}-{mon:02d}"
    return start, end, label


@router.get("/summary", response_model=ExpenseSummary)
async def summary(month: Optional[str] = Query(None, description="YYYY-MM")):
    start, end, label = _month_bounds(month)
    pipeline = [
        {"$match": {
            "category": Category.TRANSACTION.value,
            "direction": "debit",
            "timestamp": {"$gte": start, "$lt": end},
            "amount": {"$ne": None},
        }},
        {"$group": {
            "_id": "$expense_category",
            "total": {"$sum": "$amount"},
            "count": {"$sum": 1},
        }},
        {"$sort": {"total": -1}},
    ]
    by_cat: List[CategoryTotal] = []
    grand = 0.0
    grand_count = 0
    async for row in messages.aggregate(pipeline):
        cat = row["_id"] or "Other"
        total = round(row["total"], 2)
        by_cat.append(CategoryTotal(category=cat, total=total, count=row["count"]))
        grand += total
        grand_count += row["count"]
    return ExpenseSummary(
        month=label,
        total=round(grand, 2),
        transactions=grand_count,
        by_category=by_cat,
    )


@router.get("/transactions", response_model=List[Message])
async def transactions(
    expense_category: Optional[str] = None,
    month: Optional[str] = None,
    limit: int = 200,
):
    start, end, _ = _month_bounds(month)
    query: dict = {
        "category": Category.TRANSACTION.value,
        "direction": "debit",
        "timestamp": {"$gte": start, "$lt": end},
    }
    if expense_category:
        query["expense_category"] = expense_category
    cursor = messages.find(query).sort("timestamp", -1).limit(limit)
    out = []
    async for d in cursor:
        d.pop("_id", None)
        out.append(Message(**d))
    return out
