from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="PLAYTRACE API",
    description="Backend services for the TECHREST / PLAYTRACE gaming intelligence prototype.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health", tags=["system"])
def health_check() -> dict[str, str]:
    """Return the service status for local development checks."""
    return {"status": "ok", "service": "playtrace-api"}
