from fastapi import APIRouter
from ..db import prefs
from ..models import Preferences

router = APIRouter(prefix="/preferences", tags=["preferences"])

_KEY = {"_id": "singleton"}


@router.get("", response_model=Preferences)
async def get_prefs():
    doc = await prefs.find_one(_KEY)
    if not doc:
        p = Preferences()
        await prefs.insert_one({**_KEY, **p.model_dump()})
        return p
    doc.pop("_id", None)
    return Preferences(**doc)


@router.put("", response_model=Preferences)
async def set_prefs(payload: Preferences):
    await prefs.update_one(_KEY, {"$set": payload.model_dump()}, upsert=True)
    return payload
