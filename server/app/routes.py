from fastapi import APIRouter, Depends, File, Header, HTTPException, UploadFile

from . import rag, sessions
from .config import MAX_UPLOAD_MB
from .schemas import (
    AuthRequest,
    AuthResponse,
    ChatRequest,
    ChatResponse,
    SessionInfo,
    UploadResponse,
)

router = APIRouter(prefix="/api")


def current_session(
    x_session_id: str | None = Header(default=None),
) -> sessions.Session:
    session = sessions.get(x_session_id)
    if session is None:
        raise HTTPException(401, "Invalid session. Please connect again.")
    return session


@router.post("/auth", response_model=AuthResponse)
def authenticate(body: AuthRequest):
    api_key, model = body.api_key.strip(), body.model.strip()
    try:
        rag.verify_credentials(api_key, model)
    except Exception as e:
        raise HTTPException(401, f"Authentication failed: {e}")
    return AuthResponse(session_id=sessions.create(api_key, model), model=model)


@router.get("/session", response_model=SessionInfo)
def session_info(session: sessions.Session = Depends(current_session)):
    return SessionInfo(
        model=session.model,
        pdf_name=session.pdf_name,
        history=session.history,
    )


@router.delete("/session", status_code=204)
def logout(x_session_id: str | None = Header(default=None)):
    if x_session_id:
        sessions.drop(x_session_id)


@router.post("/documents", response_model=UploadResponse)
def upload_pdf(
    file: UploadFile = File(...),
    session: sessions.Session = Depends(current_session),
):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF file.")

    if file.size and file.size > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"PDF is larger than {MAX_UPLOAD_MB} MB.")
    data = file.file.read()

    try:
        vectorstore, pages, chunks = rag.index_pdf(data)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except Exception as e:
        raise HTTPException(422, f"PDF processing failed: {e}")

    session.clear_document()  # drop the previous PDF, if any
    session.vectorstore = vectorstore
    session.pdf_name = file.filename
    return UploadResponse(pdf_name=file.filename, pages=pages, chunks=chunks)


@router.delete("/documents", status_code=204)
def remove_pdf(session: sessions.Session = Depends(current_session)):
    session.clear_document()


@router.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, session: sessions.Session = Depends(current_session)):
    if session.vectorstore is None:
        raise HTTPException(409, "Upload a PDF before asking questions.")
    try:
        answer, pages = rag.answer_question(session, body.question.strip())
    except Exception as e:
        raise HTTPException(502, f"Something went wrong: {e}")
    return ChatResponse(answer=answer, sources=pages)
