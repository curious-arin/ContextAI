const STEPS = [
  { id: "auth", label: "Connect" },
  { id: "upload", label: "Upload PDF" },
  { id: "chat", label: "Ask questions" },
];

export default function Stepper({ phase }) {
  const current = STEPS.findIndex((step) => step.id === phase);
  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="Setup progress">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step.id} className="flex min-w-0 items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
              done ? "bg-emerald-500 text-white" : active ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "border border-slate-200 bg-white text-slate-400"
            }`}>
              {done ? "✓" : index + 1}
            </span>
            <span className={`whitespace-nowrap text-xs font-semibold sm:text-sm ${active ? "text-slate-900" : done ? "text-slate-600" : "text-slate-400"}`}>
              {step.label}
            </span>
            {index < STEPS.length - 1 && <span className="mx-0.5 h-px w-5 bg-slate-200 sm:mx-1 sm:w-10" />}
          </li>
        );
      })}
    </ol>
  );
}
