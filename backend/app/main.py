import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from statistics import mean
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="PLAYTRACE API",
    description="Gameplay session analytics and evidence-based coaching for TECHREST / PLAYTRACE.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = Path(__file__).resolve().parent.parent / "playtrace.db"


def connect():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialise_database():
    with connect() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                mode TEXT NOT NULL,
                duration_seconds INTEGER NOT NULL,
                hits INTEGER NOT NULL,
                misses INTEGER NOT NULL,
                accuracy REAL NOT NULL,
                avg_reaction_ms REAL NOT NULL,
                score INTEGER NOT NULL,
                events_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


initialise_database()


class GameplayEvent(BaseModel):
    hit: bool
    reaction_ms: int = Field(default=0, ge=0, le=30000)
    x: float = Field(ge=0, le=100)
    y: float = Field(ge=0, le=100)
    at_ms: int = Field(ge=0, le=30000)


class SessionInput(BaseModel):
    mode: Literal["QUICKDRAW"] = "QUICKDRAW"
    duration_seconds: int = Field(default=30, ge=1, le=300)
    events: list[GameplayEvent] = Field(default_factory=list, max_length=1000)


def build_coaching(hits: int, misses: int, accuracy: float, avg_reaction: float, total: int):
    tips = []
    if total == 0:
        return [{
            "title": "Get your first reps in",
            "detail": "No target interactions were recorded. Play another round and focus on completing deliberate shots.",
            "priority": "start here",
        }]
    if accuracy < 50:
        tips.append({
            "title": "Prioritise controlled shots",
            "detail": f"You hit {hits} of {total} target interactions ({accuracy:.0f}% accuracy). Slow down slightly and place the cursor before clicking; raw speed is not helping if shots are missed.",
            "priority": "high",
        })
    elif accuracy < 80:
        tips.append({
            "title": "Build repeatable precision",
            "detail": f"Your accuracy is {accuracy:.0f}%. Aim for a consistent centre hit before trying to increase your pace.",
            "priority": "medium",
        })
    else:
        tips.append({
            "title": "Protect your accuracy",
            "detail": f"You landed {accuracy:.0f}% of your shots. Keep this control while gradually increasing your speed.",
            "priority": "maintain",
        })
    if avg_reaction > 0 and avg_reaction > 650:
        tips.append({
            "title": "Train visual response speed",
            "detail": f"Your average successful-hit response was {avg_reaction:.0f} ms. Practise short rounds where you identify the target first, then make one clean movement.",
            "priority": "medium",
        })
    elif avg_reaction > 0:
        tips.append({
            "title": "Keep your response efficient",
            "detail": f"Your average successful-hit response was {avg_reaction:.0f} ms. Focus on keeping that response repeatable without sacrificing accuracy.",
            "priority": "maintain",
        })
    if misses >= max(3, hits):
        tips.append({
            "title": "Reduce empty clicks",
            "detail": f"You recorded {misses} misses. Make sure the cursor is over the target before clicking; avoid clicking ahead of your aim.",
            "priority": "high",
        })
    return tips[:3]


@app.get("/api/v1/health", tags=["system"])
def health_check():
    return {"status": "ok", "service": "playtrace-api"}


@app.post("/api/v1/sessions", tags=["sessions"])
def create_session(payload: SessionInput):
    events = payload.events
    hits = sum(1 for event in events if event.hit)
    misses = len(events) - hits
    accuracy = round((hits / len(events)) * 100, 1) if events else 0.0
    successful_reactions = [event.reaction_ms for event in events if event.hit]
    avg_reaction = round(mean(successful_reactions), 1) if successful_reactions else 0.0
    score = hits * 100
    created_at = datetime.now(timezone.utc).isoformat()
    try:
        with connect() as db:
            cursor = db.execute(
                """INSERT INTO sessions
                (mode, duration_seconds, hits, misses, accuracy, avg_reaction_ms, score, events_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (payload.mode, payload.duration_seconds, hits, misses, accuracy, avg_reaction,
                 score, json.dumps([event.model_dump() for event in events]), created_at),
            )
            session_id = cursor.lastrowid
    except sqlite3.Error as exc:
        raise HTTPException(status_code=500, detail="Could not save the gameplay session.") from exc

    return {
        "id": session_id,
        "mode": payload.mode,
        "duration_seconds": payload.duration_seconds,
        "hits": hits,
        "misses": misses,
        "accuracy": accuracy,
        "avg_reaction_ms": avg_reaction,
        "score": score,
        "coaching": build_coaching(hits, misses, accuracy, avg_reaction, len(events)),
        "created_at": created_at,
    }


@app.get("/api/v1/sessions", tags=["sessions"])
def list_sessions():
    try:
        with connect() as db:
            rows = db.execute(
                """SELECT id, mode, duration_seconds, hits, misses, accuracy,
                avg_reaction_ms, score, created_at FROM sessions ORDER BY id DESC LIMIT 50"""
            ).fetchall()
        return [dict(row) for row in rows]
    except sqlite3.Error as exc:
        raise HTTPException(status_code=500, detail="Could not load session history.") from exc
