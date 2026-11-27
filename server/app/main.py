from uuid import uuid4
from io import BytesIO
from fastapi import FastAPI, HTTPException, UploadFile, File, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from pypdf import PdfReader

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
        ChatGroq(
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
        "document": None,
    }

    return {
        "session_id": session_id,
        "model": model,
    }


@app.post("/api/documents")
async def upload_document(
    file: UploadFile = File(...), x_session_id: str = Header(...)
):
    session = sessions.get(x_session_id)

    if session is None:
        raise HTTPException(401, "Invalid session. Authenticate first.")

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF file.")

    try:
        content = await file.read()

        if not content:
            raise HTTPException(400, "Uploaded file is empty.")

        pdf = PdfReader(BytesIO(content))

        pages = [page.extract_text() or "" for page in pdf.pages]

        document_text = "\n".join(pages)

        if not document_text.strip():
            raise HTTPException(422, "No readable text found in the PDF.")

        session["document"] = {
            "filename": file.filename,
            "pages": len(pages),
            "text": document_text,
        }

        return {
            "message": "Document uploaded successfully.",
            "filename": file.filename,
            "pages": len(pages),
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(422, "Could not read the PDF file.")

    finally:
        await file.close()
