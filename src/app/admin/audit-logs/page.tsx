import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { prisma } from "@/lib/db";

export default async function AuditLogsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { fullName: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro title="Audit logs">
        Actor, action, resource, timestamp and status. Passwords are never stored here.
      </PageIntro>
      <div className="overflow-x-auto card">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-[var(--ol-line)] text-[var(--ol-muted)]">
            <tr>
              <th className="p-4">Time (Accra)</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Action</th>
              <th className="p-4">Resource</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-[var(--ol-line)]">
                <td className="p-4">
                  {log.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Accra" })}
                </td>
                <td className="p-4">{log.actor?.fullName ?? "System"}</td>
                <td className="p-4">{log.action}</td>
                <td className="p-4">{log.resource}{log.resourceId ? ` · ${log.resourceId.slice(0, 8)}` : ""}</td>
                <td className="p-4">{log.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
