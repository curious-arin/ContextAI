from pydantic import BaseModel, Field


class AuthRequest(BaseModel):
    api_key: str = Field(min_length=1)
    model: str = Field(min_length=1)


class AuthResponse(BaseModel):
    session_id: str
    model: str


class Message(BaseModel):
    role: str
    content: str


class SessionInfo(BaseModel):
    model: str
    pdf_name: str
    history: list[Message]


class UploadResponse(BaseModel):
    pdf_name: str
    pages: int
    chunks: int


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    answer: str
    sources: list[int]
