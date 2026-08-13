import Link from "next/link";
import { Logo } from "./Logo";
import { getSession } from "@/lib/session";

export async function PublicHeader() {
  const session = await getSession();
  const home =
    session?.role === "SYSTEM_ADMIN"
      ? "/admin"
      : session?.role === "HEALTHCARE_STAFF"
        ? "/hospital/dashboard"
        : session
          ? "/dashboard"
          : "/login";

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--ol-line)] bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--ol-muted)] md:flex">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/about-organ-donation">About donation</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href={home} className="btn-secondary !min-h-10 !px-4 text-sm">
            {session ? "Open workspace" : "Sign in"}
          </Link>
          {!session && (
            <Link href="/register-donor" className="btn-primary !min-h-10 !px-4 text-sm">
              Become a donor
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--ol-line)] bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-[var(--ol-muted)]">
            One decision can give someone another chance at life. Ghana’s national
            platform for donor intention, hospital coordination and auditable review.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Learn</p>
          <div className="mt-3 flex flex-col gap-2 text-[var(--ol-muted)]">
            <Link href="/how-it-works">How it works</Link>
            <Link href="/about-organ-donation">About organ donation</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/hospital/register">For hospitals</Link>
          </div>
        </div>
        <div className="text-sm text-[var(--ol-muted)]">
          <p className="font-semibold text-[var(--ol-ink)]">Important</p>
          <p className="mt-3">
            Hopebridge Ghana operates in line with applicable Ghanaian laws,
            regulations and clinical protocols. Clinical allocation remains with
            authorised healthcare teams.
          </p>
        </div>
      </div>
    </footer>
  );
}
