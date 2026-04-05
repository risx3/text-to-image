import io
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

import model

CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "http://localhost:5173,http://localhost:4173").split(",")
MAX_STEPS = int(os.environ.get("MAX_STEPS", 8))


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Eagerly load the model at startup so the first request isn't slow
    model.get_pipeline()
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    prompt: str
    steps: int = 4


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model.is_model_loaded()}


@app.post("/generate")
def generate(req: GenerateRequest):
    if not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty.")

    steps = max(1, min(req.steps, MAX_STEPS))

    try:
        image = model.generate(req.prompt, num_steps=steps)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    buf = io.BytesIO()
    image.save(buf, format="JPEG", quality=90)
    buf.seek(0)

    return Response(content=buf.read(), media_type="image/jpeg")
