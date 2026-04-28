from fastapi import FastAPI

from app.api.v1.router import api_router

app = FastAPI(
    title="Issue Tracker API",
    version="0.1.0",
    description="Issue tracker REST API",
)

app.include_router(api_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
