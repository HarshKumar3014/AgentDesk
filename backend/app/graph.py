"""
LangGraph pipeline: START → triage → retrieval → resolution → governance → END
After completion, persists full trace + decision to SQLite via ServiceNowClient.
"""
import json
from langgraph.graph import StateGraph, END
from sqlalchemy import select

from .agents.state import TicketState
from .agents.intake import intake_agent
from .agents.retrieval import retrieval_agent
from .agents.resolution import resolution_agent
from .agents.governance import governance_agent
from .database import AsyncSessionLocal
from .models import Incident


def build_graph():
    g = StateGraph(TicketState)
    g.add_node("triage", intake_agent)
    g.add_node("retrieval", retrieval_agent)
    g.add_node("resolution", resolution_agent)
    g.add_node("governance", governance_agent)

    g.set_entry_point("triage")
    g.add_edge("triage", "retrieval")
    g.add_edge("retrieval", "resolution")
    g.add_edge("resolution", "governance")
    g.add_edge("governance", END)

    return g.compile()


_graph = build_graph()


async def run_graph(sys_id: str) -> dict:
    async with AsyncSessionLocal() as session:
        inc = await session.get(Incident, sys_id)
        if not inc:
            raise ValueError(f"Incident {sys_id} not found")

        initial_state: TicketState = {
            "sys_id": inc.sys_id,
            "number": inc.number,
            "short_description": inc.short_description,
            "description": inc.description or "",
            "gt_category": inc.gt_category,
            "gt_urgency": inc.gt_urgency,
            "gt_assignment_group": inc.gt_assignment_group,
            "category_pred": None,
            "urgency_pred": None,
            "assignment_group_pred": None,
            "retrieved_docs": None,
            "draft_resolution": None,
            "grounding_score": None,
            "decision": None,
            "trace": [],
        }

    final_state = await _graph.ainvoke(initial_state)

    # Persist trace + decision to DB (governance already wrote via ServiceNowClient,
    # but we also persist full trace here for the trace viewer)
    async with AsyncSessionLocal() as session:
        inc = await session.get(Incident, sys_id)
        if inc:
            inc.trace = json.dumps(final_state.get("trace", []))
            inc.decision = final_state.get("decision")
            inc.grounding_score = final_state.get("grounding_score")
            inc.category_pred = final_state.get("category_pred")
            inc.urgency_pred = final_state.get("urgency_pred")
            inc.assignment_group_pred = final_state.get("assignment_group_pred")
            await session.commit()

    return final_state
