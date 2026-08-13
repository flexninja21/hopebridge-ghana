import { labelFor, statusTone } from "@/lib/status";

const tones: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  review: "bg-sky-50 text-sky-800 border-sky-200",
  danger: "bg-rose-50 text-rose-800 border-rose-200",
  neutral: "bg-slate-50 text-slate-700 border-slate-200",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${tones[statusTone(status)]}`}
    >
      {labelFor(status)}
    </span>
  );
}
