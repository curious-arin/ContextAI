# ContextAI 📑

## 🙂 Overview

My project lets you chat with your PDFs. Upload a document, ask a question in plain English, and get an answer pulled straight from it.
It's a RAG app: a React frontend talks to a FastAPI backend that handles indexing, retrieval, and the Groq LLM call. Just bring your own Groq API key and model name. No sign-up needed.

## 💡 Why ContextAI?

Papers, contracts, and manuals are full of useful info, but finding one answer means scrolling through pages of text. It's slow, and easy to miss things.

## 😉 Because

ContextAI turns a PDF into something you can talk to:

1. Enter your Groq API key and model name. The key gets verified.
2. Upload a PDF. It gets split into chunks and stored in a Chroma vector store.
3. Ask a question. The most relevant chunks go to the Groq model.
4. Get an answer based on your document, with the sources it used.

## 🖼️ Project Demo

### 1. Authentication
Enter your Groq API key and model name. The key is verified before you continue.

![Authentication step](https://github.com/explorer-arin/ContextAI/blob/main/images/authroute.png)

### 2. PDF Upload
Upload your PDF. It gets split into chunks and indexed in the vector store.

![PDF upload step](https://github.com/explorer-arin/ContextAI/blob/main/images/pdf_upload.png)

### 3. Chat
Ask questions in plain English and get answers directly in your chat, along with the sources used.

![Chat step](https://github.com/explorer-arin/ContextAI/blob/main/images/chatbot.png)

## 🚀 How to Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/explorer-arin/ContextAI.git
cd ContextAI
```

### 2. Start the backend (FastAPI)

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be running at `http://localhost:8000`.

### 3. Start the frontend (React + Vite)

Open a **new terminal** and run:

```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### 4. Use the app

1. Open `http://localhost:5173` in your browser.
2. Enter your Groq API key and model name.
3. Upload a PDF.
4. Start asking questions.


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
├── docs/
│   └── images/            # demo screenshots (auth.png, upload.png, chat.png)
├── .gitignore
├── LICENSE
└── README.md
```

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, react-markdown
- **Backend:** Python, FastAPI, Uvicorn
- **RAG:** LangChain, Groq API, HuggingFace Embeddings (sentence-transformers), ChromaDB
- **PDF parsing:** PyPDF

## 🎯 Use Cases

- Research papers
- Business reports
- Legal documents and contracts
- Technical manuals
- Study materials
- Books and other PDFs

## ☁️ Deployment Strategy & Limitation

- **Frontend (`client/`):** Deployed on Render
- **Backend (`server/`):** Deployed on Render
- Set the backend URL in the frontend, and add the frontend URL to the CORS settings in the backend.
- **Limitation:** The backend loads a HuggingFace embedding model (PyTorch + sentence-transformers), which needs more than the 512 MB of RAM on free hosting plans. On Render's free tier the service runs out of memory and restarts.

![Render memory limit exceeded](https://github.com/explorer-arin/ContextAI/blob/main/images/alert.png)


**Ways to fix it:**

- Upgrade to a plan with at least 2 GB of RAM.
- Or run the backend locally and deploy only the frontend.
