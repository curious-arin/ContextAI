import { useEffect, useState } from "react";
import { api, getSessionId, setSessionId } from "./api";
import AuthStep from "./components/AuthStep";
import UploadStep from "./components/UploadStep";
import ChatStep from "./components/ChatStep";

export default function App() {
  const [phase, setPhase] = useState("loading");
  const [model, setModel] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!getSessionId()) {
      setPhase("auth");
      return;
    }

    api
      .session()
      .then((s) => {
        setModel(s.model);
        setPdfName(s.pdf_name || "");
        setMessages(s.history);
        setPhase(s.pdf_name ? "chat" : "upload");
      })
      .catch(() => {
        setSessionId(null);
        setPhase("auth");
      });
  }, []);

  const expire = () => {
    setSessionId(null);
    setMessages([]);
    setNotice("Session expired. Please reconnect.");
    setPhase("auth");
  };

  const signOut = async () => {
    await api.logout().catch(() => {});
    setSessionId(null);
    setMessages([]);
    setPdfName("");
    setModel("");
    setNotice("");
    setPhase("auth");
  };

  const changePdf = async () => {
    await api.removePdf().catch(() => {});
    setMessages([]);
    setPdfName("");
    setPhase("upload");
  };

  if (phase === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-600" />
          Loading...
        </div>
      </main>
    );
  }

  if (phase === "chat") {
    return (
      <ChatStep
        model={model}
        pdfName={pdfName}
        messages={messages}
        setMessages={setMessages}
        onExpired={expire}
        onChangePdf={changePdf}
        onSignOut={signOut}
      />
    );
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#f7f8fc] px-4 py-6 sm:px-6">
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-indigo-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-violet-100/50 blur-3xl" />

      <div className="relative w-full max-w-[440px]">
        {phase === "auth" && (
          <AuthStep
            notice={notice}
            onSuccess={(m) => {
              setModel(m);
              setNotice("");
              setPhase("upload");
            }}
          />
        )}

        {phase === "upload" && (
          <UploadStep
            model={model}
            onExpired={expire}
            onSignOut={signOut}
            onReady={(name) => {
              setPdfName(name);
              setMessages([]);
              setPhase("chat");
            }}
          />
        )}
      </div>
    </main>
  );
}
