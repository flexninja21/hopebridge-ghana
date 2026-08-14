import { labelFor, statusTone } from "@/lib/status";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`tone-${statusTone(status)} inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold`}
    >
      {labelFor(status)}
    </span>
  );
}
