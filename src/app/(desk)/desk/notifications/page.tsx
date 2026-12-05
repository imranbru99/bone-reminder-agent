import { Empty } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  const unread = rows.filter((row) => !row.read).length;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Notices</p>
        <h1>In-app notices</h1>
        <p className="lede">SCAN_REMIND writes here. Nothing is emailed from this install.</p>
      </header>
      {unread ? (
        <form action={markAllNotifications}>
          <button className="btn" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {rows.length === 0 ? (
        <Empty title="No notices yet" body="A notice appears when a due SCAN_REMIND job runs and remindEnabled is on." />
      ) : (
        rows.map((row) => (
          <article key={row.id} className="panel">
            <p className="kicker">{formatWhen(row.createdAt)}</p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            {row.read ? (
              <p className="muted">Read</p>
            ) : (
              <form action={markNotification}>
                <input type="hidden" name="id" value={row.id} />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))
      )}
    </div>
  );
}
