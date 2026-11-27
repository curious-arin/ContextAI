import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../api";

function BrandMark() {
  return (
    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#176B45] text-white">
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 5.5C6.5 4 9.5 4.5 12 6v15c-2.5-1.5-5.5-2-9-0.5v-15Z" />
        <path d="M21 5.5C17.5 4 14.5 4.5 12 6v15c2.5-1.5 5.5-2 9-0.5v-15Z" />
      </svg>
    </div>
  );
}

export default function ChatStep({
  pdfName,
  messages,
  setMessages,
  onExpired,
  onChangePdf,
  onSignOut,
}) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, busy]);

  async function send(text) {
    const question = text.trim();

    if (!question || busy) return;

    setError("");
    setInput("");
    setBusy(true);

    setMessages((current) => [...current, { role: "user", content: question }]);

    try {
      const res = await api.chat(question);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: res.answer,
          sources: res.sources,
        },
      ]);
    } catch (err) {
      if (err.status === 401) return onExpired();

      setMessages((current) => current.slice(0, -1));
      setInput(question);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[100dvh] min-h-[560px] flex-col bg-[#f3f7f2] text-[#294b37]">
      {/* Header */}
      <header className="z-10 flex shrink-0 items-center justify-between border-b border-[#e1e9df] bg-white px-4 py-3 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark />

          <div className="min-w-0">
            <div
              className="font-extrabold tracking-tight text-[#183b2b]"
              style={{ fontFamily: "Manrope, sans-serif" }}
            >
              ContextAI
            </div>
          </div>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-2">
          <button
            onClick={onChangePdf}
            className="rounded-lg border border-[#e1e9df] px-3 py-2 text-xs font-semibold text-[#557060] transition hover:border-[#a8c9ae] hover:text-[#176B45]"
          >
            Change PDF
          </button>

          <button
            onClick={onSignOut}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-[#829487] transition hover:bg-[#f3f7f2] hover:text-[#355543]"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Chat messages */}
      <main
        className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"
        aria-live="polite"
      >
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5">
          {/* Welcome message */}
          {messages.length === 0 && (
            <div className="my-auto flex flex-col items-center py-10 text-center">
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[#dce9dc] bg-[#edf5ed] text-2xl text-[#176B45]">
                ✦
              </div>

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#27845A]">
                Ready to explore
              </span>

              <h1
                className="mt-3 text-3xl font-bold tracking-tight text-[#183b2b] sm:text-4xl"
                style={{ fontFamily: "Manrope, sans-serif" }}
              >
                Ask your document anything.
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-[#829487]">
                Start a conversation about{" "}
                <span className="font-semibold text-[#355543]">{pdfName}</span>.
              </p>
            </div>
          )}

          {/* Message list */}
          {messages.map((message, index) => (
            <article
              key={index}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#176B45] text-white">
                  ✦
                </div>
              )}

              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3.5 shadow-sm sm:max-w-[82%] ${
                  message.role === "user"
                    ? "rounded-br-md bg-[#176B45] text-white"
                    : "rounded-bl-md border border-[#e1e9df] bg-white text-[#355543]"
                }`}
              >
                {message.role === "assistant" ? (
                  <div className="markdown-content text-sm">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>
                )}

                {/* Source pages */}
                {message.sources?.length > 0 && (
                  <div className="mt-4 border-t border-[#edf1eb] pt-3">
                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#91a294]">
                      Source pages
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {message.sources.map((page) => (
                        <span
                          key={page}
                          className="rounded-md bg-[#edf6ee] px-2 py-1 text-[10px] font-bold text-[#276344]"
                        >
                          Page {page}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {message.role === "user" && (
                <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e3ebe1] text-xs font-bold text-[#557060]">
                  You
                </div>
              )}
            </article>
          ))}

          {/* Loading indicator */}
          {busy && (
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#176B45] text-white">
                ✦
              </div>

              <div
                className="flex items-center gap-1.5 rounded-2xl border border-[#e1e9df] bg-white px-4 py-4 shadow-sm"
                aria-label="ContextAI is thinking"
              >
                <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#27845A]" />
                <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#27845A]" />
                <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#27845A]" />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </main>

      {/* Input area */}
      <footer className="shrink-0 border-t border-[#e1e9df] bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 rounded-2xl border border-[#dce7dc] bg-[#f8faf7] p-2 shadow-inner transition"
          >
            <textarea
              rows={1}
              value={input}
              placeholder="Ask a question about your document…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              className="max-h-36 min-h-[44px] flex-1 resize-y bg-transparent px-3 py-3 text-sm leading-5 text-[#294b37] outline-none focus:outline-none focus:ring-0 placeholder:text-[#a0afa2]"
            />

            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="mb-0.5 flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#176B45] px-4 text-sm font-bold text-white transition hover:bg-[#125638] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send <span aria-hidden="true">↑</span>
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}
