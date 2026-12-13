"""
Agent 1 — Intake & Classification
Predicts category, urgency, assignment_group from short_description + description.
"""
import json
from .state import TicketState, TraceEntry
from .llm_factory import get_llm

CATEGORIES = ["hardware", "software", "network", "access"]
ASSIGNMENT_GROUPS = [
    "Hardware Support", "Software Support", "Network Operations",
    "Access Management", "Database Team", "Security Team", "Field Services",
]

PROMPT = """You are an ITSM triage agent. Classify the following IT incident.

Short description: {short_description}
Description: {description}

Respond ONLY with valid JSON (no markdown):
{{
  "category": "<one of: hardware, software, network, access>",
  "urgency": <integer 1-3, where 1=Critical, 2=High, 3=Medium/Low>,
  "assignment_group": "<one of: Hardware Support, Software Support, Network Operations, Access Management, Database Team, Security Team, Field Services>",
  "reasoning": "<one sentence explaining classification>"
}}"""


async def intake_agent(state: TicketState) -> dict:
    llm = get_llm(temperature=0, json_mode=True)

    prompt = PROMPT.format(
        short_description=state["short_description"],
        description=state.get("description") or "",
    )

    inp = {
        "short_description": state["short_description"],
        "description": state.get("description", ""),
    }

    response = await llm.ainvoke(prompt)
    raw = response.content

    try:
        parsed = json.loads(raw)
        category = parsed.get("category", "software").lower()
        if category not in CATEGORIES:
            category = "software"
        urgency = int(parsed.get("urgency", 2))
        if urgency not in (1, 2, 3):
            urgency = 2
        assignment_group = parsed.get("assignment_group", "Software Support")
        if assignment_group not in ASSIGNMENT_GROUPS:
            assignment_group = "Software Support"
        reasoning = parsed.get("reasoning", "")
    except (json.JSONDecodeError, ValueError):
        category, urgency, assignment_group, reasoning = "software", 2, "Software Support", raw

    entry: TraceEntry = {
        "agent": "intake",
        "input": inp,
        "reasoning": reasoning,
        "output": {
            "category_pred": category,
            "urgency_pred": urgency,
            "assignment_group_pred": assignment_group,
        },
    }

    return {
        "category_pred": category,
        "urgency_pred": urgency,
        "assignment_group_pred": assignment_group,
        "trace": [entry],
    }
