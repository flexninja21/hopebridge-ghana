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
    <header className="sticky top-0 z-20 border-b border-[var(--ol-line)] bg-[#fffaf3]/90 backdrop-blur">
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
            <Link href="/register-donor" className="btn-clay !min-h-10 !px-4 text-sm">
              Record my intention
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-0 bg-[var(--ol-primary-dark)] text-white">
      <div className="kente-bar" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 max-w-sm text-sm text-white/75">
            A donor registry for Ghana. Talk to your family first, then record the
            intention here.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Learn</p>
          <div className="mt-3 flex flex-col gap-2 text-white/75">
            <Link href="/how-it-works">How it works</Link>
            <Link href="/about-organ-donation">About organ donation</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/hospital/register">For hospitals</Link>
          </div>
        </div>
        <div className="text-sm text-white/75">
          <p className="font-semibold text-white">Accra desk</p>
          <p className="mt-3">
            +233 30 274 0100
            <br />
            support@hopebridge.com.gh
            <br />
            Weekdays, 8am–5pm
          </p>
        </div>
      </div>
    </footer>
  );
}
