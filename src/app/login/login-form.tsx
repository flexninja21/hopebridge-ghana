"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Unable to sign in.");
      return;
    }
    const next = params.get("next");
    const role = data.user.role as string;
    router.push(
      next ||
        (role === "SYSTEM_ADMIN"
          ? "/admin"
          : role === "HEALTHCARE_STAFF"
            ? "/hospital/dashboard"
            : "/dashboard"),
    );
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="kente-bar" />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Logo />
        <div className="card mt-6 p-6">
          <h1 className="display text-3xl">Sign in</h1>
          <p className="mt-2 text-sm text-[var(--ol-muted)]">
            Use the email you registered with. Donors, hospital staff and
            administrators each have their own workspace.
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input className="input" id="email" name="email" type="email" required autoComplete="username" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input className="input" id="password" name="password" type="password" required autoComplete="current-password" />
            </div>
            {error && <p className="text-sm form-error">{error}</p>}
            <button className="btn-clay w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <p className="mt-4 text-sm text-[var(--ol-muted)]">
            New here?{" "}
            <Link className="font-semibold text-[var(--ol-clay)]" href="/register-donor">
              Register a donor intention
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
