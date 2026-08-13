"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function WithdrawForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function withdraw(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirm("Withdraw your donor intention? Open potential matches will be superseded. You will be excluded from preliminary matching.")) {
      return;
    }
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/donors/me/withdraw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: form.get("reason") }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Intention withdrawn." : data.error ?? "Could not withdraw.");
    if (response.ok) router.refresh();
  }

  return (
    <form className="card p-6" onSubmit={withdraw}>
      <h2 className="font-semibold">Withdraw donor intention</h2>
      <textarea
        className="textarea mt-3"
        name="reason"
        rows={3}
        placeholder="Optional reason"
      />
      {message && <p className="mt-3 text-sm">{message}</p>}
      <button className="btn-danger mt-4">Withdraw intention</button>
    </form>
  );
}
