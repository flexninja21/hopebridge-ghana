import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full ${
          light ? "bg-white/15 text-white" : "bg-[var(--ol-primary)] text-white"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 20s7-4.4 7-10.2C19 6.5 16.8 5 14.7 5c-1.3 0-2.4.6-3.2 1.6C10.7 5.6 9.6 5 8.3 5 6.2 5 4 6.5 4 9.8 4 15.6 12 20 12 20Z"
            stroke="currentColor"
            strokeWidth="1.7"
            fill="currentColor"
            fillOpacity="0.15"
          />
        </svg>
      </span>
      <span className={light ? "text-white" : "text-[var(--ol-ink)]"}>
        <span className="block text-sm font-semibold leading-none">Hopebridge</span>
        <span className={`block text-xs ${light ? "text-white/70" : "text-[var(--ol-muted)]"}`}>
          Ghana
        </span>
      </span>
    </Link>
  );
}
