
import { useState } from "react";
import { api, setSessionId } from "../api";

export default function AuthStep({ notice, onSuccess }) {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await api.auth(apiKey.trim(), model.trim());
      setSessionId(res.session_id);
      onSuccess(res.model);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#f3f7f2] px-4 py-6">
      <form
        onSubmit={submit}
        className="w-full max-w-[390px] rounded-3xl border border-[#e1e9df] bg-white p-6 shadow-[0_20px_60px_-25px_rgba(22,55,37,0.18)] sm:p-8"
      >
        {/* Education-inspired logo */}
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#176b45] text-white shadow-lg shadow-emerald-900/15">
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 7.5C9.5 5.8 6.5 5.5 3 6.5v12c3.5-1 6.5-.7 9 1 2.5-1.7 5.5-2 9-1v-12c-3.5-1-6.5-.7-9 1Z" />
              <path d="M12 7.5v12M6.5 9.5c1.5 0 2.5.3 3.5.8M17.5 9.5c-1.5 0-2.5.3-3.5.8" />
              <path d="m17.5 3 .6 1.5 1.5.5-1.5.6-.6 1.5-.5-1.5-1.5-.6 1.5-.5.5-1.5Z" fill="currentColor" stroke="none" />
            </svg>
          </div>

          <span className="text-lg font-bold tracking-tight text-[#183b2b]">
            ContextAI
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#183b2b]">
          Connect to Groq
        </h1>

        <p className="mt-1 text-sm text-[#718276]">
          Enter your credentials to continue.
        </p>

        {notice && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            {notice}
          </div>
        )}

        <div className="mt-7 space-y-5">
          <div>
            <div className="relative">
              <input
                id="api-key"
                type={showKey ? "text" : "password"}
                autoComplete="off"
                placeholder="Enter your API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
                className="h-12 w-full rounded-xl border border-[#dce6dc] bg-[#f7faf6] px-4 pr-16 text-sm text-[#183b2b] outline-none transition placeholder:text-[#a0ada1] focus:border-[#27845a] focus:bg-white focus:ring-4 focus:ring-[#27845a]/10"
              />

              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute inset-y-0 right-4 text-xs font-semibold text-[#27845a]"
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            
            <input
              id="model"
              type="text"
              autoComplete="off"
              placeholder="Enter your model name"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
              className="h-12 w-full rounded-xl border border-[#dce6dc] bg-[#f7faf6] px-4 text-sm text-[#183b2b] outline-none transition placeholder:text-[#a0ada1] focus:border-[#27845a] focus:bg-white focus:ring-4 focus:ring-[#27845a]/10"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy || !apiKey.trim() || !model.trim()}
          className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-[#125638] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? (
            "Connecting..."
          ) : (
            <>
              Continue <span>→</span>
            </>
          )}
        </button>
      </form>
    </main>
  );
}
