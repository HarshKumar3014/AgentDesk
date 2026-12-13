"""
Download HugBor/servicenow_incidents_25k_slm4, seed SQLite.
Synthesizes realistic impact distribution (Low/Medium/High) correlated with urgency,
since the raw dataset has flat impact="Medium".

Run: python -m app.scripts.ingest_dataset
"""
import asyncio
import random
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from datasets import load_dataset
from sqlalchemy import select

from app.database import init_db, AsyncSessionLocal
from app.models import Incident, _new_sys_id
from app.config import settings

IMPACT_BY_URGENCY = {
    1: {"High": 0.60, "Medium": 0.30, "Low": 0.10},
    2: {"High": 0.20, "Medium": 0.55, "Low": 0.25},
    3: {"High": 0.05, "Medium": 0.35, "Low": 0.60},
}


def _synthesize_impact(urgency: int) -> str:
    dist = IMPACT_BY_URGENCY.get(urgency, {"Medium": 1.0})
    choices = list(dist.keys())
    weights = list(dist.values())
    return random.choices(choices, weights=weights, k=1)[0]


async def main():
    await init_db()
    print(f"Loading dataset: {settings.hf_dataset}")
    ds = load_dataset(settings.hf_dataset, split="train")
    rows = ds.select(range(min(settings.dataset_sample_size, len(ds))))
    print(f"Rows to ingest: {len(rows)}")

    async with AsyncSessionLocal() as session:
        # Check existing count
        result = await session.execute(select(Incident))
        existing = len(result.scalars().all())
        if existing > 0:
            print(f"DB already has {existing} rows. Use --force to re-seed.")
            if "--force" not in sys.argv:
                return

        count = 0
        batch = []
        for row in rows:
            urgency = int(row.get("urgency", 2))
            impact = _synthesize_impact(urgency)
            inc = Incident(
                sys_id=_new_sys_id(),
                number=str(row.get("number", f"INC{count:07d}")),
                short_description=str(row.get("short_description", "")),
                description=str(row.get("description", "")),
                category=str(row.get("category", "")),
                urgency=urgency,
                impact=impact,
                assignment_group=str(row.get("assignment_group", "")),
                state="open",
                resolution=str(row.get("resolution", "")),
                resolution_notes=str(row.get("resolution_notes", "")),
                # Store ground truth for eval
                gt_category=str(row.get("category", "")),
                gt_urgency=urgency,
                gt_assignment_group=str(row.get("assignment_group", "")),
                gt_resolution_notes=str(row.get("resolution_notes", "")),
            )
            batch.append(inc)
            count += 1
            if len(batch) >= 500:
                session.add_all(batch)
                await session.commit()
                batch = []
                print(f"  Committed {count} rows...")

        if batch:
            session.add_all(batch)
            await session.commit()

    print(f"Done. Ingested {count} incidents.")


if __name__ == "__main__":
    asyncio.run(main())
