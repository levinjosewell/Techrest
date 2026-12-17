# PLAYTRACE — Initial Architecture

## Data flow

1. The browser training game records gameplay events.
2. The frontend sends validated event batches to the FastAPI backend.
3. The backend validates and persists session data.
4. Analytics calculate performance metrics and identify repeated patterns.
5. The coaching layer translates verified findings into recommendations.
6. The dashboard presents session reports and progress history.

## Five-hour prototype boundary

- Deliver one polished, playable aim-training mode first.
- Capture actual target, hit, miss, and response-time events.
- Calculate metrics from recorded events; do not fabricate results.
- Begin with explainable rules for mistake detection.
- Generate coaching only from measured findings.
- Expand only after the complete play-to-insight flow works.
