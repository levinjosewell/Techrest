# TECHREST — PLAYTRACE

**Your gameplay. Decoded.**

PLAYTRACE is an AI-powered gaming performance intelligence platform. It is designed to turn gameplay events into understandable performance insights, identify recurring mistakes, and recommend focused training.

## Prototype direction

The initial prototype will use a browser-based aim-training experience. It will capture real player interactions such as target appearances, hits, misses, and response times. A Python backend will analyse those events and return evidence-based coaching insights.

## Initial technology plan

- **Frontend:** Next.js, React, TypeScript, and Tailwind CSS
- **Game:** Browser-based training mode
- **Backend:** Python and FastAPI
- **Analytics:** Python, NumPy, and Pandas
- **Prototype storage:** SQLite
- **Visualisation:** Recharts
- **Coaching:** Recommendations grounded in measured session metrics

## Initial project scaffold

```text
TECHREST/
├── frontend/
│   └── src/
│       └── app/
│           ├── layout.tsx
│           ├── page.tsx
│           └── globals.css
├── backend/
│   └── app/
│       ├── main.py
│       └── api/
│           └── routes/
├── docs/
│   └── ARCHITECTURE.md
├── .gitignore
└── README.md
```

## Development principles

1. Record real gameplay events; do not fabricate player performance.
2. Calculate metrics in the backend and keep the frontend focused on presentation.
3. Ground every coaching recommendation in measured evidence.
4. Start with one playable training mode and complete the end-to-end experience before expanding scope.
5. Keep the prototype small enough to build, test, and demonstrate reliably.

## Current status

Initial repository setup and project scaffolding. Gameplay, persistent session storage, analytics, and coaching are planned implementation milestones.
