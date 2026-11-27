from uuid import uuid4
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq

app = FastAPI(title="ContextAI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class AuthRequest(BaseModel):
    api_key: str = Field(min_length=1)
    model: str = Field(min_length=1)


sessions = {}


@app.post("/api/auth")
def authenticate(body: AuthRequest):
    api_key = body.api_key.strip()
    model = body.model.strip()

    if not api_key or not model:
        raise HTTPException(400, "API key and model are required.")

    try:
        response = ChatGroq(
            model=model,
            api_key=api_key,
            temperature=0.3,
            max_tokens=100,
        ).invoke("Reply with OK.")

    except Exception:
        raise HTTPException(401, "Authentication failed. Check your API key and model.")

    session_id = uuid4().hex

    sessions[session_id] = {
        "api_key": api_key,
        "model": model,
    }

    return {
        "session_id": session_id,
        "model": model,
    }
