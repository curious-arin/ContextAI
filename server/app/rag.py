from functools import lru_cache

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.documents.base import Blob
from langchain_community.document_loaders.parsers import PyPDFParser
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from .config import EMBEDDING_MODEL
from .prompts import PROMPT
from .sessions import Session


@lru_cache(maxsize=1)
def get_embeddings():
    return HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)


def build_llm(api_key, model, max_tokens=500):
    return ChatGroq(
        model=model,
        api_key=api_key,
        temperature=0.3,
        max_tokens=max_tokens,
    )


def verify_credentials(api_key, model):
    build_llm(api_key, model, max_tokens=100).invoke("Reply with OK.")


def index_pdf(pdf_bytes):
    docs = list(PyPDFParser().lazy_parse(Blob(data=pdf_bytes)))

    chunks = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
    ).split_documents(docs)

    if not chunks:
        raise ValueError("No readable text found in this PDF. Scanned PDFs need OCR.")

    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=get_embeddings(),
    )

    return vectorstore, len(docs), len(chunks)


def answer_question(session: Session, question: str):
    retriever = session.vectorstore.as_retriever(
        search_kwargs={"k": 3},
    )

    docs = retriever.invoke(question)
    parts, pages = [], set()

    for doc in docs:
        page = doc.metadata.get("page")
        number = page + 1 if page is not None else "Unavailable"

        if page is not None:
            pages.add(number)

        parts.append(
            f"Source: {session.pdf_name}\n"
            f"Page: {number}\n\n"
            f"Content:\n{doc.page_content}"
        )

    history = "\n".join(
        f"{'User' if m['role'] == 'user' else 'ContextAI'}: {m['content']}"
        for m in session.history[-6:]
    )

    response = build_llm(session.api_key, session.model).invoke(
        PROMPT.invoke({
            "context": "\n\n".join(parts),
            "question": question,
            "history": history,
        })
    )

    answer = str(response.content)

    session.history.extend([
        {"role": "user", "content": question},
        {"role": "assistant", "content": answer},
    ])

    return answer, sorted(pages)
