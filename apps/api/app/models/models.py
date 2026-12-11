import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from app.db.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String(36), primary_key=True, default=new_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(120), nullable=False)
    preferred_language = Column(String(8), default="en", nullable=False)
    education_level = Column(String(160), default="Undergraduate", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(String(64), primary_key=True)
    name = Column(String(120), nullable=False)
    slug = Column(String(120), unique=True, nullable=False)
    description = Column(Text, nullable=False)
    accent = Column(String(32), default="cyan", nullable=False)
    active = Column(Boolean, default=True, nullable=False)


class Topic(Base):
    __tablename__ = "topics"

    id = Column(String(64), primary_key=True)
    subject_id = Column(String(64), ForeignKey("subjects.id"), nullable=False, index=True)
    name = Column(String(160), nullable=False)
    slug = Column(String(160), unique=True, nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String(32), default="Intermediate", nullable=False)


class TopicMastery(Base):
    __tablename__ = "topic_mastery"
    __table_args__ = (UniqueConstraint("student_id", "topic_id", name="uq_student_topic"),)

    id = Column(String(36), primary_key=True, default=new_uuid)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    topic_id = Column(String(64), ForeignKey("topics.id"), nullable=False, index=True)
    proficiency = Column(Integer, nullable=True)  # null => not_assessed (FR-SKILL-02)
    target = Column(Integer, default=80, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(String(36), primary_key=True, default=new_uuid)
    subject_id = Column(String(64), ForeignKey("subjects.id"), nullable=False)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    questions = Column(JSON, nullable=False)  # Includes private correct_index
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class AssessmentAttempt(Base):
    __tablename__ = "assessment_attempts"

    id = Column(String(36), primary_key=True, default=new_uuid)
    assessment_id = Column(String(36), ForeignKey("assessments.id"), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    answers = Column(JSON, nullable=False)
    score = Column(Integer, nullable=False)
    topic_results = Column(JSON, nullable=False)
    completed_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class TutorSession(Base):
    __tablename__ = "tutor_sessions"

    id = Column(String(36), primary_key=True, default=new_uuid)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    subject_id = Column(String(64), ForeignKey("subjects.id"), nullable=False)
    topic_id = Column(String(64), ForeignKey("topics.id"), nullable=True)
    language = Column(String(8), default="en", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class TutorMessage(Base):
    __tablename__ = "tutor_messages"

    id = Column(String(36), primary_key=True, default=new_uuid)
    session_id = Column(String(36), ForeignKey("tutor_sessions.id"), nullable=False, index=True)
    role = Column(String(16), nullable=False)
    message = Column(Text, nullable=False)
    language = Column(String(8), default="en", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


class MindtraceSession(Base):
    __tablename__ = "mindtrace_sessions"

    id = Column(String(36), primary_key=True, default=new_uuid)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    subject_id = Column(String(64), ForeignKey("subjects.id"), nullable=False)
    topic_id = Column(String(64), ForeignKey("topics.id"), nullable=False)
    state = Column(String(32), default="awaiting_reasoning", nullable=False)
    outcome = Column(String(32), nullable=True)
    language = Column(String(8), default="en", nullable=False)
    initial_question = Column(JSON, nullable=False)
    selected_option_index = Column(Integer, nullable=True)
    student_reasoning = Column(Text, nullable=True)
    diagnosis = Column(JSON, nullable=True)
    challenge = Column(JSON, nullable=True)
    teachback_text = Column(Text, nullable=True)
    evaluation = Column(JSON, nullable=True)
    transfer_question = Column(JSON, nullable=True)  # Includes private correct_index
    transfer_answer_index = Column(Integer, nullable=True)
    transfer_correct = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class Misconception(Base):
    __tablename__ = "misconceptions"

    id = Column(String(36), primary_key=True, default=new_uuid)
    student_id = Column(String(36), ForeignKey("profiles.id"), nullable=False, index=True)
    subject_id = Column(String(64), ForeignKey("subjects.id"), nullable=False)
    topic_id = Column(String(64), ForeignKey("topics.id"), nullable=False)
    code = Column(String(64), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(32), default="detected", nullable=False)
    confidence = Column(Float, default=0.8, nullable=False)
    node_type = Column(String(16), default="concept", nullable=False)
    pos_x = Column(Integer, default=50, nullable=False)
    pos_y = Column(Integer, default=50, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class MisconceptionEvent(Base):
    __tablename__ = "misconception_events"

    id = Column(String(36), primary_key=True, default=new_uuid)
    misconception_id = Column(String(36), ForeignKey("misconceptions.id"), nullable=False, index=True)
    session_id = Column(String(36), ForeignKey("mindtrace_sessions.id"), nullable=False)
    event_type = Column(String(32), nullable=False)
    evidence = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
