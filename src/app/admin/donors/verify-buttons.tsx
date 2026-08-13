"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VerifyButtons({
  id,
  endpoint,
}: {
  id: string;
  endpoint: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function decide(decision: "VERIFIED" | "REJECTED") {
    setBusy(true);
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, notes: `Admin decision for ${id}` }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <button className="btn-primary !min-h-10 text-sm" disabled={busy} onClick={() => decide("VERIFIED")}>
        Verify
      </button>
      <button className="btn-secondary !min-h-10 text-sm" disabled={busy} onClick={() => decide("REJECTED")}>
        Reject
      </button>
    </div>
  );
}
