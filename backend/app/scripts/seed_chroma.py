"""
Embeds historical resolutions + resolution_notes into ChromaDB.
Uses ChromaDB's built-in ONNX all-MiniLM-L6-v2 — no Ollama required.

Run: python -m app.scripts.seed_chroma
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

import chromadb
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction
from sqlalchemy import select

from app.database import init_db, AsyncSessionLocal
from app.models import Incident
from app.config import settings

BATCH_SIZE = 256


async def main():
    await init_db()

    os.makedirs(settings.chroma_path, exist_ok=True)
    client = chromadb.PersistentClient(path=settings.chroma_path)

    # Recreate collection
    try:
        client.delete_collection(settings.chroma_collection)
        print("Deleted existing collection.")
    except Exception:
        pass

    col = client.create_collection(
        name=settings.chroma_collection,
        embedding_function=DefaultEmbeddingFunction(),
        metadata={"hnsw:space": "cosine"},
    )

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Incident))
        incidents = result.scalars().all()

    print(f"Seeding {len(incidents)} incidents into ChromaDB...")

    ids, docs, metas = [], [], []
    for i, inc in enumerate(incidents):
        text = f"{inc.short_description}\n{inc.resolution_notes or ''}\n{inc.resolution or ''}"
        ids.append(str(i))
        docs.append(text)
        metas.append({
            "sys_id": inc.sys_id,
            "number": inc.number,
            "resolution_notes": (inc.resolution_notes or "")[:500],
            "resolution": (inc.resolution or "")[:500],
            "category": inc.category or "",
            "urgency": inc.urgency or 2,
        })

        if len(ids) >= BATCH_SIZE:
            # Fetch fresh ref each batch — avoids ChromaDB stale-collection bug
            client.get_collection(
                name=settings.chroma_collection,
                embedding_function=DefaultEmbeddingFunction(),
            ).add(ids=ids, documents=docs, metadatas=metas)
            ids, docs, metas = [], [], []
            print(f"  Added {i+1}/{len(incidents)}")

    if ids:
        client.get_collection(
            name=settings.chroma_collection,
            embedding_function=DefaultEmbeddingFunction(),
        ).add(ids=ids, documents=docs, metadatas=metas)

    count = col.count()
    print(f"Done. ChromaDB collection '{settings.chroma_collection}' has {count} vectors.")


if __name__ == "__main__":
    asyncio.run(main())
