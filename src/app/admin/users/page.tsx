import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";
import UserStatusButtons from "./user-status-buttons";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
    },
  });

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro title="Users" />
      <div className="space-y-3">
        {users.map((user) => (
          <article key={user.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-semibold">{user.fullName}</p>
              <p className="text-sm text-[var(--ol-muted)]">
                {user.email} · {user.role}
              </p>
              <div className="mt-2"><StatusBadge status={user.status} /></div>
            </div>
            {user.id !== session.id && (
              <UserStatusButtons id={user.id} status={user.status} />
            )}
          </article>
        ))}
      </div>
    </AppShell>
  );
}
