"""
Mock ServiceNow Table API — /api/now/table/incident
Mirrors ServiceNow's real Table API response envelope: {"result": ...}
"""
import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..models import Incident

router = APIRouter()


def _to_snow(inc: Incident) -> dict:
    return {
        "sys_id": inc.sys_id,
        "number": inc.number,
        "short_description": inc.short_description,
        "description": inc.description or "",
        "category": inc.category or "",
        "urgency": str(inc.urgency or ""),
        "impact": inc.impact or "",
        "assignment_group": inc.assignment_group or "",
        "state": inc.state,
        "resolution": inc.resolution or "",
        "resolution_notes": inc.resolution_notes or "",
        "close_notes": inc.close_notes or "",
        "work_notes": inc.work_notes or "",
        "category_pred": inc.category_pred or "",
        "urgency_pred": str(inc.urgency_pred or ""),
        "assignment_group_pred": inc.assignment_group_pred or "",
        "grounding_score": inc.grounding_score,
        "decision": inc.decision or "",
        "trace": json.loads(inc.trace) if inc.trace else [],
        "sys_created_on": inc.created_at.isoformat() if inc.created_at else "",
        "sys_updated_on": inc.updated_at.isoformat() if inc.updated_at else "",
    }


@router.get("/incident")
async def list_incidents(
    category: Optional[str] = Query(None),
    urgency: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    limit: int = Query(50, le=1000),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Incident)
    if category:
        stmt = stmt.where(Incident.category == category)
    if urgency:
        stmt = stmt.where(Incident.urgency == int(urgency))
    if state:
        stmt = stmt.where(Incident.state == state)
    stmt = stmt.offset(offset).limit(limit)
    result = await db.execute(stmt)
    incidents = result.scalars().all()
    return {"result": [_to_snow(i) for i in incidents]}


@router.get("/incident/{sys_id}")
async def get_incident(sys_id: str, db: AsyncSession = Depends(get_db)):
    inc = await db.get(Incident, sys_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return {"result": _to_snow(inc)}


@router.patch("/incident/{sys_id}")
async def update_incident(sys_id: str, body: dict, db: AsyncSession = Depends(get_db)):
    inc = await db.get(Incident, sys_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    allowed = {
        "state", "resolution", "close_notes", "category", "urgency",
        "assignment_group", "category_pred", "urgency_pred",
        "assignment_group_pred", "grounding_score", "decision", "trace",
        "impact", "resolution_notes",
    }
    for k, v in body.items():
        if k == "work_notes":
            # Append to work_notes like ServiceNow does
            existing = inc.work_notes or ""
            inc.work_notes = f"{existing}\n[{datetime.utcnow().isoformat()}] {v}".strip()
        elif k == "trace":
            inc.trace = json.dumps(v)
        elif k in allowed:
            setattr(inc, k, v)

    inc.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(inc)
    return {"result": _to_snow(inc)}


@router.post("/incident")
async def create_incident(body: dict, db: AsyncSession = Depends(get_db)):
    from ..models import _new_sys_id
    inc = Incident(
        sys_id=_new_sys_id(),
        number=body.get("number", f"INC{_new_sys_id()[:7].upper()}"),
        short_description=body.get("short_description", ""),
        description=body.get("description", ""),
        category=body.get("category"),
        urgency=int(body["urgency"]) if body.get("urgency") else None,
        impact=body.get("impact", "Medium"),
        assignment_group=body.get("assignment_group"),
        state=body.get("state", "open"),
    )
    db.add(inc)
    await db.commit()
    await db.refresh(inc)
    return {"result": _to_snow(inc)}
