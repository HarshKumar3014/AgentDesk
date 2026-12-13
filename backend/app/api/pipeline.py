"""
Pipeline trigger + trace fetch endpoints.
Wired to LangGraph graph after Task 5.
"""
import json
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db, AsyncSessionLocal
from ..models import Incident, _new_sys_id
from ..config import settings

router = APIRouter()


class TriageRequest(BaseModel):
    short_description: str
    description: str = ""


@router.post("/triage")
async def triage(req: TriageRequest):
    """
    Live triage: create a fresh incident from user input, run the full
    4-agent pipeline synchronously, return prediction + solution + grounding.
    """
    if not req.short_description.strip():
        raise HTTPException(status_code=400, detail="short_description required")

    sys_id = _new_sys_id()
    async with AsyncSessionLocal() as session:
        inc = Incident(
            sys_id=sys_id,
            number=f"AIH{sys_id[:7].upper()}",
            short_description=req.short_description.strip(),
            description=req.description.strip(),
            impact="Medium",
            state="open",
        )
        session.add(inc)
        await session.commit()

    from ..graph import run_graph
    result = await run_graph(sys_id)

    grounding = result.get("grounding_score") or 0.0
    return {
        "sys_id": sys_id,
        "number": f"AIH{sys_id[:7].upper()}",
        "short_description": req.short_description.strip(),
        "description": req.description.strip(),
        "category_pred": result.get("category_pred"),
        "urgency_pred": result.get("urgency_pred"),
        "assignment_group_pred": result.get("assignment_group_pred"),
        "draft_resolution": result.get("draft_resolution"),
        "retrieved_docs": result.get("retrieved_docs") or [],
        "grounding_score": grounding,
        "grounding_threshold": settings.grounding_threshold,
        "grounded": grounding >= settings.grounding_threshold,
        "decision": result.get("decision"),
        "trace": result.get("trace") or [],
    }


@router.post("/run/{sys_id}")
async def run_pipeline(
    sys_id: str,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    inc = await db.get(Incident, sys_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Import graph lazily to avoid startup cost before Ollama is ready
    from ..graph import run_graph
    background_tasks.add_task(run_graph, sys_id)
    return {"status": "pipeline_started", "sys_id": sys_id}


@router.post("/run/{sys_id}/sync")
async def run_pipeline_sync(sys_id: str, db: AsyncSession = Depends(get_db)):
    """Synchronous variant — waits for completion. Use for eval scripts."""
    inc = await db.get(Incident, sys_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    from ..graph import run_graph
    result = await run_graph(sys_id)
    return {"status": "completed", "sys_id": sys_id, "decision": result.get("decision")}


@router.get("/trace/{sys_id}")
async def get_trace(sys_id: str, db: AsyncSession = Depends(get_db)):
    inc = await db.get(Incident, sys_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return {
        "sys_id": sys_id,
        "decision": inc.decision,
        "grounding_score": inc.grounding_score,
        "trace": json.loads(inc.trace) if inc.trace else [],
    }
