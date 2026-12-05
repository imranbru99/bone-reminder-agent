import Link from "next/link";
import { redirect } from "next/navigation";
import { Empty, StatusPill } from "@/components/bits";
import { canReadVisits, reminderWhere, seesAllVisits } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Reminders" };

export default async function RemindersPage() {
  const user = await requireUser();
  if (!canReadVisits(user)) redirect("/forbidden");
  const rows = await prisma.reminder.findMany({
    where: reminderWhere(user),
    include: { visit: true, user: { select: { name: true } } },
    orderBy: { remindOn: "asc" },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Reminders</p>
        <h1>Thirty days before</h1>
        <p className="lede">Each row is the clinic date minus 30 days. SCAN_REMIND sends a notice only when the row is due and remindEnabled is on.</p>
      </header>
      {rows.length === 0 ? (
        <Empty title="No reminders yet" body="Add a clinic date and the 30-day reminder is created with it." href="/desk/visits/new" action="Add a date" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Remind on</th>
                <th>Clinic date</th>
                <th>Clinic</th>
                <th>Notice</th>
                {seesAllVisits(user) ? <th>Person</th> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/desk/reminders/${row.id}`}>{formatDayTime(row.remindOn)}</Link>
                  </td>
                  <td>{formatDayTime(row.visit.scheduledOn)}</td>
                  <td>{row.visit.clinicName}</td>
                  <td>
                    <StatusPill status={row.status} kind="reminder" />
                  </td>
                  {seesAllVisits(user) ? <td>{row.user.name}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
