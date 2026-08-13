import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { prisma } from "@/lib/db";
import NotificationsList from "./notifications-list";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const notifications = await prisma.notification.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AppShell role={session.role} name={session.fullName}>
      <PageIntro title="Notifications">
        Registry and case updates for your account.
      </PageIntro>
      <NotificationsList
        items={notifications.map((item) => ({
          id: item.id,
          title: item.title,
          body: item.body,
          createdAt: item.createdAt.toISOString(),
          read: Boolean(item.readAt),
        }))}
      />
    </AppShell>
  );
}
