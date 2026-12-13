import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Text, DateTime, Float
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base


def _new_sys_id() -> str:
    return uuid.uuid4().hex


class Incident(Base):
    __tablename__ = "incidents"

    sys_id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_new_sys_id)
    number: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    short_description: Mapped[str] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(50), nullable=True)
    urgency: Mapped[int] = mapped_column(Integer, nullable=True)
    impact: Mapped[str] = mapped_column(String(20), nullable=True)
    assignment_group: Mapped[str] = mapped_column(String(100), nullable=True)
    state: Mapped[str] = mapped_column(String(20), default="open")
    resolution: Mapped[str] = mapped_column(Text, nullable=True)
    resolution_notes: Mapped[str] = mapped_column(Text, nullable=True)
    close_notes: Mapped[str] = mapped_column(Text, nullable=True)
    work_notes: Mapped[str] = mapped_column(Text, nullable=True)

    # Ground truth from dataset (for eval)
    gt_category: Mapped[str] = mapped_column(String(50), nullable=True)
    gt_urgency: Mapped[int] = mapped_column(Integer, nullable=True)
    gt_assignment_group: Mapped[str] = mapped_column(String(100), nullable=True)
    gt_resolution_notes: Mapped[str] = mapped_column(Text, nullable=True)

    # Agent outputs
    category_pred: Mapped[str] = mapped_column(String(50), nullable=True)
    urgency_pred: Mapped[int] = mapped_column(Integer, nullable=True)
    assignment_group_pred: Mapped[str] = mapped_column(String(100), nullable=True)
    grounding_score: Mapped[float] = mapped_column(Float, nullable=True)
    decision: Mapped[str] = mapped_column(String(20), nullable=True)
    trace: Mapped[str] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
