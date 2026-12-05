import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  const actor = await requireDesk();
  if (!can(actor, "notifications.read")) redirect("/forbidden");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { email: true, name: true } } },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Notices</p>
        <h1>Notices across accounts</h1>
      </header>
      {rows.length === 0 ? <p>No notices yet.</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="panel">
          <p className="kicker">
            {formatWhen(row.createdAt)} · {row.user.email} · {row.read ? "Read" : "Unread"}
          </p>
          <h2>{row.title}</h2>
          <p>{row.body}</p>
        </article>
      ))}
    </div>
  );
}
