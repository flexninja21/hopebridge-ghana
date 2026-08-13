"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ReviewActions, labelFor } from "@/lib/status";

export default function MatchReviewForm({ matchId }: { matchId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/matches/${matchId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: form.get("action"),
        notes: form.get("notes"),
      }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Review recorded and audit log updated." : data.error ?? "Review failed.");
    if (response.ok) router.refresh();
  }

  return (
    <form className="card p-6" onSubmit={submit}>
      <h2 className="font-semibold">Record a review action</h2>
      <p className="mt-2 text-sm text-[var(--ol-muted)]">
        These actions update the case workflow. Transplant approval is recorded by
        the authorised healthcare team.
      </p>
      <label className="mt-4 block">
        <span className="label">Action</span>
        <select className="select" name="action" required>
          {Object.values(ReviewActions).map((action) => (
            <option key={action} value={action}>{labelFor(action)}</option>
          ))}
        </select>
      </label>
      <label className="mt-4 block">
        <span className="label">Notes</span>
        <textarea className="textarea" name="notes" rows={3} />
      </label>
      {message && <p className="mt-3 text-sm">{message}</p>}
      <button className="btn-primary mt-4">Save review</button>
    </form>
  );
}
