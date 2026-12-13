"""
Evaluation script — PoC benchmark on synthetic dataset.
Results reflect performance on the HugBor/servicenow_incidents_25k_slm4
synthetic dataset only and are NOT generalizable benchmarks.

Run: python scripts/eval.py --sample 100
"""
import argparse
import asyncio
import json
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..","backend"))

import httpx
from sqlalchemy import select

from app.database import init_db, AsyncSessionLocal
from app.models import Incident
from app.graph import run_graph

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")


async def run_eval(sample: int):
    await init_db()

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Incident).limit(sample))
        incidents = result.scalars().all()

    print(f"\n=== EVAL: {len(incidents)} incidents (synthetic benchmark) ===\n")

    cat_correct = 0
    urg_correct = 0
    ag_correct = 0
    auto_resolve_count = 0
    escalate_count = 0
    grounding_scores = []
    total = len(incidents)

    for i, inc in enumerate(incidents):
        print(f"  Running {i+1}/{total}: {inc.number}", end="\r")
        try:
            result = await run_graph(inc.sys_id)
        except Exception as e:
            print(f"\n  ERROR on {inc.number}: {e}")
            continue

        if result.get("category_pred") == inc.gt_category:
            cat_correct += 1
        if result.get("urgency_pred") == inc.gt_urgency:
            urg_correct += 1
        if result.get("assignment_group_pred") == inc.gt_assignment_group:
            ag_correct += 1

        decision = result.get("decision", "escalate")
        if decision == "auto_resolve":
            auto_resolve_count += 1
        else:
            escalate_count += 1

        gs = result.get("grounding_score")
        if gs is not None:
            grounding_scores.append(gs)

    print(f"\n{'='*55}")
    print(f"RESULTS (synthetic dataset benchmark — not generalizable)")
    print(f"{'='*55}")
    print(f"Sample size:            {total}")
    print(f"Category accuracy:      {cat_correct/total*100:.1f}%  ({cat_correct}/{total})")
    print(f"Urgency accuracy:       {urg_correct/total*100:.1f}%  ({urg_correct}/{total})")
    print(f"Assignment group acc:   {ag_correct/total*100:.1f}%  ({ag_correct}/{total})")
    print(f"Auto-resolve rate:      {auto_resolve_count/total*100:.1f}%  ({auto_resolve_count}/{total})")
    print(f"Escalate rate:          {escalate_count/total*100:.1f}%  ({escalate_count}/{total})")
    if grounding_scores:
        avg_gs = sum(grounding_scores) / len(grounding_scores)
        print(f"Avg grounding score:    {avg_gs:.3f}")
    print(f"{'='*55}\n")
    print("NOTE: Dataset has only ~20 unique ticket archetypes (synthetic).")
    print("These numbers reflect pattern matching on a templated benchmark,")
    print("not real-world ITSM incident generalization.\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--sample", type=int, default=50, help="Number of incidents to eval")
    args = parser.parse_args()
    asyncio.run(run_eval(args.sample))
