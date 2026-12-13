from typing import Annotated, Any, Optional
from typing_extensions import TypedDict
import operator


class TraceEntry(TypedDict):
    agent: str
    input: dict
    reasoning: str
    output: dict


def _append(a: list, b: list) -> list:
    return a + b


class TicketState(TypedDict):
    # Ticket core fields
    sys_id: str
    number: str
    short_description: str
    description: str

    # Ground truth (from dataset, for eval)
    gt_category: Optional[str]
    gt_urgency: Optional[int]
    gt_assignment_group: Optional[str]

    # Agent outputs
    category_pred: Optional[str]
    urgency_pred: Optional[int]
    assignment_group_pred: Optional[str]
    retrieved_docs: Optional[list[dict]]
    draft_resolution: Optional[str]
    grounding_score: Optional[float]
    decision: Optional[str]  # "auto_resolve" | "escalate"

    # Append-only trace — each agent appends one TraceEntry
    trace: Annotated[list[TraceEntry], _append]
