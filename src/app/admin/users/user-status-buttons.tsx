"use client";

import { useRouter } from "next/navigation";

export default function UserStatusButtons({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const next = status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";

  async function toggle() {
    await fetch(`/api/admin/users/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
  }

  return (
    <button className="btn-secondary !min-h-10 text-sm" onClick={toggle}>
      {next === "SUSPENDED" ? "Suspend" : "Reactivate"}
    </button>
  );
}
