# ContextAI 📑

## 🙂 Overview

My project lets you chat with your PDFs. Upload a document, ask a question in plain English, and get an answer pulled straight from it.
It's a RAG app: a React frontend talks to a FastAPI backend that handles indexing, retrieval, and the Groq LLM call. Just bring your own Groq API key and model name. No sign-up needed.

## 💡 Why ContextAI?

Papers, contracts, and manuals are full of useful info, but finding one answer means scrolling through pages of text. It's slow, and easy to miss things.

## 😉 Because

ContextAI turns a PDF into something you can talk to:

1. Enter your Groq API key and model name. The key gets verified.
2. Upload a PDF. It's split into chunks and stored in a Chroma vector store.
3. Ask a question. The most relevant chunks go to the Groq model.
4. Get an answer based on your document, with the sources it used.

## 📁 Folder Structure

```text
ContextAI/
├── server/                # FastAPI backend
│   ├── app/
│   │   ├── main.py        # app setup, CORS
│   │   ├── routes.py      # API endpoints
│   │   ├── rag.py         # PDF indexing, retrieval, LLM call
│   │   ├── prompts.py     # prompt templates
│   │   ├── sessions.py    # in-memory sessions
│   │   ├── schemas.py     # request/response models
│   │   └── config.py      # settings
│   ├── raw/               # original command-line version
│   └── requirements.txt
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # Stepper, AuthStep, UploadStep, ChatStep
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, react-markdown
- **Backend:** Python, FastAPI, Uvicorn
- **AI / RAG:** LangChain, Groq API, HuggingFace Embeddings (sentence-transformers), ChromaDB
- **PDF parsing:** PyPDF

## 🎯 Use Cases

- Research papers
- Business reports
- Legal documents and contracts
- Technical manuals
- Study materials
- Books and other PDFs