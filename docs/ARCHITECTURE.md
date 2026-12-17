# PLAYTRACE — Prototype Architecture

## Implemented prototype flow

1. QUICKDRAW runs in the browser and records target hits, empty clicks, response time, and elapsed time.
2. The frontend sends the measured events to the FastAPI session endpoint.
3. FastAPI validates the payload and calculates accuracy, average successful-hit response time, hits, misses, and score.
4. SQLite stores the session and its event data.
5. An explainable coaching layer creates recommendations from measured session metrics.
6. The dashboard loads saved sessions and displays recent performance.

## API

- `GET /api/v1/health` — service health check.
- `POST /api/v1/sessions` — save and analyse one QUICKDRAW session.
- `GET /api/v1/sessions` — retrieve recent saved sessions.

## Prototype boundaries

- Coaching is currently a deterministic, explainable rules engine, not a trained machine-learning model or external LLM.
- The training environment is a browser aim trainer, not telemetry from a commercial game.
- Reaction time is measured from target appearance to a successful click.
- Session history is stored locally in SQLite on the backend machine.
- The prototype should be tested locally before any deployment claims are made.
