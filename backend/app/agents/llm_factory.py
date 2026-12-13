"""
Returns a LangChain chat model based on LLM_BACKEND config.
Swap Ollama ↔ Groq via .env — no code changes needed.
"""
from ..config import settings


def get_llm(temperature: float = 0, json_mode: bool = False):
    if settings.llm_backend == "groq":
        from langchain_groq import ChatGroq
        return ChatGroq(
            model=settings.groq_model,
            api_key=settings.groq_api_key,
            temperature=temperature,
        )
    else:
        from langchain_ollama import ChatOllama
        kwargs = dict(
            model=settings.llm_model,
            base_url=settings.ollama_base_url,
            temperature=temperature,
        )
        if json_mode:
            kwargs["format"] = "json"
        return ChatOllama(**kwargs)
