from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import init_db
from .api import incidents, pipeline


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="ServiceNow ITSM AI PoC", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock ServiceNow Table API
app.include_router(incidents.router, prefix="/api/now/table")

# AI pipeline endpoints
app.include_router(pipeline.router, prefix="/pipeline")


@app.get("/health")
async def health():
    return {"status": "ok"}
