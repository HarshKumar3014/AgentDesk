"""
Embed historical resolutions + resolution_notes, upsert into Qdrant.
Uses Ollama nomic-embed-text (or bge-small-en via sentence-transformers as fallback).

Run: python -m app.scripts.seed_qdrant
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from sqlalchemy import select
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

from app.database import init_db, AsyncSessionLocal
from app.models import Incident
from app.config import settings
from app.agents.retrieval import embed_text

BATCH_SIZE = 64


async def main():
    await init_db()

    client = QdrantClient(url=settings.qdrant_url)

    # Probe embedding dimension
    probe = await embed_text("test")
    dim = len(probe)
    print(f"Embedding dim: {dim}")

    # Create or recreate collection
    existing = [c.name for c in client.get_collections().collections]
    if settings.qdrant_collection in existing:
        client.delete_collection(settings.qdrant_collection)
    client.create_collection(
        settings.qdrant_collection,
        vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
    )

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Incident))
        incidents = result.scalars().all()

    print(f"Embedding {len(incidents)} incidents...")
    points = []
    for i, inc in enumerate(incidents):
        text = f"{inc.resolution_notes or ''}\n{inc.resolution or ''}"
        vec = await embed_text(text)
        points.append(
            PointStruct(
                id=i,
                vector=vec,
                payload={
                    "sys_id": inc.sys_id,
                    "number": inc.number,
                    "resolution_notes": inc.resolution_notes or "",
                    "resolution": inc.resolution or "",
                    "category": inc.category or "",
                    "urgency": inc.urgency,
                },
            )
        )
        if len(points) >= BATCH_SIZE:
            client.upsert(settings.qdrant_collection, points=points)
            points = []
            print(f"  Upserted {i+1}/{len(incidents)}")

    if points:
        client.upsert(settings.qdrant_collection, points=points)

    count = client.count(settings.qdrant_collection).count
    print(f"Done. Qdrant collection '{settings.qdrant_collection}' has {count} vectors.")


if __name__ == "__main__":
    asyncio.run(main())
