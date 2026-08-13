"use client";

import { useState } from "react";

type Item = { id: string; title: string; body: string; createdAt: string; read: boolean };

export default function NotificationsList({ items }: { items: Item[] }) {
  const [rows, setRows] = useState(items);

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}/read`, { method: "POST" });
    setRows((current) => current.map((row) => (row.id === id ? { ...row, read: true } : row)));
  }

  if (rows.length === 0) {
    return <p className="card p-6 text-[var(--ol-muted)]">No notifications yet.</p>;
  }

  return (
    <div className="space-y-3">
      {rows.map((item) => (
        <article key={item.id} className="card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-[var(--ol-muted)]">{item.body}</p>
              <p className="mt-2 text-xs text-[var(--ol-muted)]">
                {new Date(item.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Accra" })}
              </p>
            </div>
            {!item.read && (
              <button className="btn-secondary !min-h-10 text-sm" onClick={() => markRead(item.id)}>
                Mark read
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
