"""
Agent 3 — Resolution & Action
Drafts root-cause + fix grounded in retrieved evidence.
Grounding score = cosine similarity (via ChromaDB score) + LLM self-critique average.
"""
import json
import numpy as np
from .state import TicketState, TraceEntry
from .llm_factory import get_llm

DRAFT_PROMPT = """You are an ITSM resolution agent. Draft a root-cause analysis and resolution for this IT incident.

Incident:
- Short description: {short_description}
- Description: {description}
- Predicted category: {category}
- Predicted urgency: {urgency}

Retrieved similar past incidents (use these as evidence):
{evidence}

Write a concise resolution (3-5 sentences) grounded in the evidence above.
Do NOT invent solutions not supported by the evidence."""

CRITIQUE_PROMPT = """You are a quality reviewer. Score how well the draft resolution is supported by the evidence.

Evidence:
{evidence}

Draft resolution:
{draft}

Respond ONLY with JSON: {{"score": <float 0.0-1.0>, "reason": "<one sentence>"}}
1.0 = fully grounded in evidence, 0.0 = completely unsupported."""


async def resolution_agent(state: TicketState) -> dict:
    llm = get_llm(temperature=0.2)
    llm_json = get_llm(temperature=0, json_mode=True)

    docs = state.get("retrieved_docs") or []
    evidence_text = "\n---\n".join(
        f"[{d['number']}] {d['resolution_notes']}\n{d['resolution']}" for d in docs
    ) or "No similar incidents found."

    draft_prompt = DRAFT_PROMPT.format(
        short_description=state["short_description"],
        description=state.get("description", ""),
        category=state.get("category_pred", "unknown"),
        urgency=state.get("urgency_pred", 2),
        evidence=evidence_text,
    )

    draft_resp = await llm.ainvoke(draft_prompt)
    draft = draft_resp.content.strip()

    # LLM self-critique for grounding
    critique_resp = await llm_json.ainvoke(
        CRITIQUE_PROMPT.format(evidence=evidence_text[:2000], draft=draft)
    )
    try:
        critique = json.loads(critique_resp.content)
        llm_score = float(critique.get("score", 0.5))
        critique_reason = critique.get("reason", "")
    except (json.JSONDecodeError, ValueError):
        llm_score = 0.5
        critique_reason = critique_resp.content

    # Retrieval similarity score (average of top-k ChromaDB scores)
    retrieval_score = float(np.mean([d["score"] for d in docs])) if docs else 0.0

    grounding_score = round((retrieval_score + llm_score) / 2, 4)

    entry: TraceEntry = {
        "agent": "resolution",
        "input": {
            "short_description": state["short_description"],
            "retrieved_count": len(docs),
        },
        "reasoning": critique_reason,
        "output": {
            "draft_resolution": draft[:500],
            "retrieval_similarity": round(retrieval_score, 4),
            "llm_critique_score": round(llm_score, 4),
            "grounding_score": grounding_score,
        },
    }

    return {"draft_resolution": draft, "grounding_score": grounding_score, "trace": [entry]}
