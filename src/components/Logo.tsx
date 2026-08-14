import Link from "next/link";
import { LogoMark } from "./LogoMark";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark />
      <span className={light ? "text-white" : "text-[var(--ol-ink)]"}>
        <span className="block text-sm font-semibold leading-none">Hopebridge</span>
        <span className={`block text-xs ${light ? "text-white/70" : "text-[var(--ol-muted)]"}`}>
          Ghana
        </span>
      </span>
    </Link>
  );
}
