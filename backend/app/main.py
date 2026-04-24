from fastapi import FastAPI

app = FastAPI(
    title="Issue Tracker API",
    version="0.1.0",
    description="Issue tracker REST API",
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
