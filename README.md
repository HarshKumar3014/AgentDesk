# ServiceNow ITSM Agentic AI PoC

Multi-agent AI RAG platform automating ITSM incident triage and resolution. No Docker required — runs fully local.

## Architecture

The 25k HuggingFace dataset is the knowledge base. Four LangGraph agents run in sequence:

```
START → Intake & Classification → Knowledge Retrieval → Resolution & Action → Governance & Escalation → END
```

| Agent | Role |
|---|---|
| **Intake & Classification** | Predicts `category`, `urgency`, `assignment_group` via LLM |
| **Knowledge Retrieval** | Queries ChromaDB for top-5 similar historical incidents |
| **Resolution & Action** | Drafts resolution grounded in evidence; scores grounding (retrieval similarity + LLM critique) |
| **Governance & Escalation** | Auto-resolves if urgency ≥ 2 and grounding ≥ threshold; otherwise escalates |

Every agent appends to an append-only `trace` — rendered live in the UI.

## Frontend Sections

| Route | What it is |
|---|---|
| `/` | Marketing landing — dark technical site explaining the pipeline + anti-hallucination story |
| `/triage` | **Live triage** — type any incident, agents run end-to-end, see prediction + grounded solution + evidence + verdict |
| `/console` | Incident console — ServiceNow-style list of the 25k incidents |
| `/console/:sys_id` | Incident detail + full agent trace viewer |

The triage page is the headline demo: a user writes a short description, the 4 agents
run live, and the result shows the predicted classification, a resolution grounded in
retrieved precedent, the retrieved evidence itself, and a grounding verdict
(supported → auto-resolve, or unsupported → escalate).

## Stack

| Layer | Technology |
|---|---|
| Orchestration | LangGraph |
| LLM | Ollama (`qwen2.5:7b`) **or** Groq (`llama-3.1-8b-instant`) — config-driven |
| Vector store | ChromaDB (in-process, no server) |
| Embeddings | ChromaDB default (ONNX all-MiniLM-L6-v2, no GPU/Ollama needed) |
| Backend | FastAPI + SQLite |
| Frontend | React + Vite + Tailwind |

## Prerequisites

**Option A — Ollama (fully local):**
```bash
# https://ollama.com
ollama pull qwen2.5:7b
```

**Option B — Groq (faster setup, free tier):**
Get a free API key at console.groq.com.

## Setup

```bash
# 1. Clone / enter project
cd AgentDesk

# 2. Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# 3. Configure
cp ../.env.example ../.env
# Edit .env: set LLM_BACKEND=groq + GROQ_API_KEY, or leave as ollama

# 4. Seed database from Hugging Face (downloads ~25k rows once)
python -m app.scripts.ingest_dataset

# 5. Build ChromaDB vector index
python -m app.scripts.seed_chroma

# 6. Start backend
uvicorn app.main:app --reload --port 8000

# 7. Frontend (new terminal)
cd ../frontend
npm install
npm run dev

# Open http://localhost:3000
```

## Groq vs Ollama

Set in `.env`:
```bash
# Groq
LLM_BACKEND=groq
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.1-8b-instant   # or llama3-70b-8192

# Ollama
LLM_BACKEND=ollama
LLM_MODEL=qwen2.5:7b              # or llama3.1:8b
```

Embeddings always use ChromaDB's built-in ONNX model regardless of LLM backend.

## Swapping to Real ServiceNow

Agents use `ServiceNowClient` — base URL + auth from config only:
```bash
SERVICENOW_BASE_URL=https://your-instance.service-now.com
SERVICENOW_USER=your_username
SERVICENOW_PASSWORD=your_password
```
No code changes needed.

## Eval

```bash
# From backend/ with venv active
python ../scripts/eval.py --sample 100
```

Results are PoC benchmark on synthetic dataset — not generalizable.

## Dataset Note

Source: `HugBor/servicenow_incidents_25k_slm4` — synthetic, ~20 unique ticket archetypes, flat `impact="Medium"`. Impact is synthesized to Low/Medium/High on ingest (correlated with urgency). Eval numbers reflect templated benchmark performance only.

## Project Structure

```
backend/app/
├── agents/
│   ├── state.py          # LangGraph TicketState + append-only trace
│   ├── llm_factory.py    # Returns ChatOllama or ChatGroq from config
│   ├── intake.py         # Agent 1: classification
│   ├── retrieval.py      # Agent 2: ChromaDB RAG
│   ├── resolution.py     # Agent 3: draft + grounding score
│   └── governance.py     # Agent 4: auto-resolve or escalate
├── api/
│   ├── incidents.py      # Mock ServiceNow Table API
│   └── pipeline.py       # /pipeline/run + /pipeline/trace
├── scripts/
│   ├── ingest_dataset.py # HF dataset → SQLite
│   └── seed_chroma.py    # SQLite → ChromaDB vectors
├── graph.py              # LangGraph pipeline wiring
├── servicenow_client.py  # Abstracted Table API client
└── main.py
```
