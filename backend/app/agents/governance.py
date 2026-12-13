"""
Agent 4 — Governance & Escalation
Policy: low/medium urgency + grounding_score >= threshold → auto-resolve
Otherwise → escalate (write work note, leave open)
Performs final write-back via ServiceNowClient.
"""
from ..config import settings
from ..servicenow_client import ServiceNowClient
from .state import TicketState, TraceEntry


async def governance_agent(state: TicketState) -> dict:
    urgency = state.get("urgency_pred") or state.get("gt_urgency") or 2
    grounding = state.get("grounding_score") or 0.0
    draft = state.get("draft_resolution") or ""

    auto_resolve = (
        urgency >= settings.auto_resolve_max_urgency  # urgency 2 or 3 (not Critical=1)
        and grounding >= settings.grounding_threshold
    )
    decision = "auto_resolve" if auto_resolve else "escalate"

    client = ServiceNowClient()

    if auto_resolve:
        reasoning = (
            f"Urgency {urgency} (not critical) and grounding score {grounding:.2f} "
            f">= threshold {settings.grounding_threshold}. Auto-resolving."
        )
        await client.update_incident(
            state["sys_id"],
            {
                "state": "resolved",
                "resolution": draft,
                "close_notes": f"Auto-resolved by AI agent. Grounding score: {grounding:.2f}",
                "category_pred": state.get("category_pred"),
                "urgency_pred": state.get("urgency_pred"),
                "assignment_group_pred": state.get("assignment_group_pred"),
                "grounding_score": grounding,
                "decision": decision,
            },
        )
    else:
        reason_parts = []
        if urgency < settings.auto_resolve_max_urgency:
            reason_parts.append(f"urgency={urgency} (Critical — requires human review)")
        if grounding < settings.grounding_threshold:
            reason_parts.append(
                f"grounding score {grounding:.2f} < threshold {settings.grounding_threshold}"
            )
        reasoning = "Escalating: " + "; ".join(reason_parts) + "."

        work_note = (
            f"AI agent flagged for human review. "
            f"Predicted category={state.get('category_pred')}, urgency={urgency}. "
            f"Grounding score={grounding:.2f}. Draft: {draft[:200]}..."
        )
        await client.update_incident(
            state["sys_id"],
            {
                "state": "in_progress",
                "work_notes": work_note,
                "category_pred": state.get("category_pred"),
                "urgency_pred": state.get("urgency_pred"),
                "assignment_group_pred": state.get("assignment_group_pred"),
                "grounding_score": grounding,
                "decision": decision,
            },
        )

    entry: TraceEntry = {
        "agent": "governance",
        "input": {
            "urgency_pred": urgency,
            "grounding_score": grounding,
            "threshold": settings.grounding_threshold,
        },
        "reasoning": reasoning,
        "output": {"decision": decision},
    }

    return {"decision": decision, "trace": [entry]}
