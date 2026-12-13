"""
Agent 2 — Knowledge Retrieval
Queries ChromaDB (in-process) for top-k similar past incidents.
ChromaDB uses its default ONNX-based all-MiniLM-L6-v2 embeddings — no Ollama needed for retrieval.
"""
import chromadb
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

from ..config import settings
from .state import TicketState, TraceEntry

TOP_K = 5

_client = None
_collection = None


def _get_collection():
    global _client, _collection
    if _collection is None:
        _client = chromadb.PersistentClient(path=settings.chroma_path)
        _collection = _client.get_or_create_collection(
            name=settings.chroma_collection,
            embedding_function=DefaultEmbeddingFunction(),
        )
    return _collection


async def retrieval_agent(state: TicketState) -> dict:
    query_text = f"{state['short_description']}\n{state.get('description', '')}"

    col = _get_collection()
    results = col.query(
        query_texts=[query_text],
        n_results=min(TOP_K, col.count()),
        include=["documents", "metadatas", "distances"],
    )

    docs = []
    if results["documents"] and results["documents"][0]:
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        ):
            docs.append({
                "score": round(1 - dist, 4),  # distance → similarity
                "resolution_notes": meta.get("resolution_notes", ""),
                "resolution": meta.get("resolution", ""),
                "category": meta.get("category", ""),
                "urgency": meta.get("urgency"),
                "number": meta.get("number", ""),
                "text": doc,
            })

    entry: TraceEntry = {
        "agent": "retrieval",
        "input": {"query": query_text[:300]},
        "reasoning": f"Retrieved top-{len(docs)} similar incidents from ChromaDB by cosine similarity.",
        "output": {
            "retrieved_count": len(docs),
            "top_score": docs[0]["score"] if docs else 0,
        },
    }

    return {"retrieved_docs": docs, "trace": [entry]}
