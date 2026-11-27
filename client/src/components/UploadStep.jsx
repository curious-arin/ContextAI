import { useRef, useState } from "react";
import { api } from "../api";

const formatSize = (bytes) =>
  bytes > 1048576
    ? `${(bytes / 1048576).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;

export default function UploadStep({ model, onReady, onExpired, onSignOut }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function pick(nextFile) {
    setError("");
    if (!nextFile) return;

    if (!nextFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }

    setFile(nextFile);
  }

  async function process() {
    if (!file || busy) return;

    setError("");
    setBusy(true);

    try {
      const res = await api.upload(file);
      onReady(res.pdf_name);
    } catch (err) {
      if (err.status === 401) return onExpired();
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-[1.75rem] border border-[#e1e9df] bg-white p-6 shadow-soft sm:p-8">
      {/* Header */}
      <div className="mb-7">
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f2e9] text-[#176B45]">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 7v10m-5-5h10" />
            <path d="M4 4h16v16H4z" />
          </svg>
        </div>

        <h2
          className="text-2xl font-extrabold tracking-tight text-[#183b2b]"
          style={{ fontFamily: "Manrope, sans-serif" }}
        >
          Add a document
        </h2>
        <p className="mt-2 text-sm text-[#718477]">
          Upload a PDF to get started.
        </p>
      </div>

      {/* Connected model */}
      <div className="mb-5 flex items-center justify-between rounded-xl border border-[#e7eee5] bg-[#f6f9f5] px-4 py-3">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#91a294]">
            Connected model
          </div>
          <div
            className="mt-1 truncate text-sm font-semibold text-[#355543]"
            title={model}
          >
            {model}
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="ml-3 shrink-0 text-xs font-bold text-[#176B45] transition hover:text-[#104b30]"
        >
          Change key
        </button>
      </div>

      {/* File input */}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {/* Upload area */}
      <div
        className={`group cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition sm:p-9 ${
          dragging
            ? "border-[#27845A] bg-[#edf6ee]"
            : file
              ? "border-[#8bb99a] bg-[#f1f8f1]"
              : "border-[#dce7dc] bg-[#f8faf7] hover:border-[#8bb99a] hover:bg-[#f1f7f0]"
        }`}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !busy) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) pick(e.dataTransfer.files[0]);
        }}
        role="button"
        tabIndex={0}
        aria-label="Choose or drop a PDF file"
        aria-disabled={busy}
      >
        <div
          className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl ${
            file
              ? "bg-[#dcefe0] text-[#176B45]"
              : "bg-white text-[#27845A] shadow-sm"
          }`}
        >
          {file ? (
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path
                d="m5 12 4 4L19 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path
                d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {file ? (
          <>
            <div className="mx-auto max-w-full truncate text-sm font-bold text-[#294b37]">
              {file.name}
            </div>
            <p className="mt-1 text-xs text-[#829487]">
              {formatSize(file.size)} · Click to change
            </p>
          </>
        ) : (
          <>
            <div className="text-sm font-bold text-[#294b37]">
              Drop your PDF here
            </div>
            <p className="mt-1 text-sm text-[#829487]">
              or{" "}
              <span className="font-semibold text-[#176B45]">browse files</span>
            </p>
            <p className="mt-4 text-[11px] font-medium text-[#9aaa9c]">
              PDF files only · Up to your server's upload limit
            </p>
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Processing status */}
      {busy && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#dcebdd] bg-[#f1f7f0] px-4 py-3 text-xs leading-5 text-[#356548]"
        >
          Reading pages and preparing your document. The first upload may take a
          little longer.
        </div>
      )}

      {/* Process button */}
      <button
        type="button"
        onClick={process}
        disabled={!file || busy}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#176B45] px-5 text-sm font-bold text-white shadow-lg shadow-[#176B45]/15 transition hover:-translate-y-0.5 hover:bg-[#125638] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
      >
        {busy ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Preparing document…
          </>
        ) : (
          <>
            Process PDF <span aria-hidden="true">→</span>
          </>
        )}
      </button>
    </section>
  );
}
