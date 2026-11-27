from dataclasses import dataclass, field

@dataclass
class Session:
    api_key: str
    model: str
    vectorstore: object = None
    pdf_name: str = ""
    history: list = field(default_factory=list)

    def clear_document(self):
        if self.vectorstore is not None:
            try:
                self.vectorstore.delete_collection()
            except Exception:
                pass

        self.vectorstore = None
        self.pdf_name = ""
        self.history = []


_sessions = {}

def create(api_key, model):
    from uuid import uuid4
    session_id = uuid4().hex
    _sessions[session_id] = Session(api_key, model)
    return session_id

def get(session_id):
    return _sessions.get(session_id)

def drop(session_id):
    session = _sessions.pop(session_id, None)
    if session:
        session.clear_document()
