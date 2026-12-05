import Link from "next/link";
import { StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All reminders" };

export default async function AdminRemindersPage() {
  await requireDesk();
  const rows = await prisma.reminder.findMany({
    include: { visit: true, user: { select: { name: true, email: true } } },
    orderBy: { remindOn: "asc" },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Reminders</p>
        <h1>Every 30-day mark</h1>
      </header>
      {rows.length === 0 ? <p>No reminders yet.</p> : null}
      {rows.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Remind on</th>
                <th>Clinic</th>
                <th>Status</th>
                <th>Person</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/desk/reminders/${row.id}`}>{formatDayTime(row.remindOn)}</Link>
                  </td>
                  <td>
                    <Link href={`/admin/visits/${row.visitId}`}>{row.visit.clinicName}</Link>
                  </td>
                  <td>
                    <StatusPill status={row.status} kind="reminder" />
                  </td>
                  <td>{row.user.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
