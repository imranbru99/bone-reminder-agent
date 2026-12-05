import Link from "next/link";
import { redirect } from "next/navigation";
import { canReadVisits, visitWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const user = await requireUser();
  if (!canReadVisits(user)) redirect("/forbidden");
  const year = new Date().getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 11, 31, 23, 59, 59, 999);
  const visits = await prisma.scanVisit.findMany({
    where: { ...visitWhere(user), scheduledOn: { gte: start, lte: end } },
    include: { reminder: true },
    orderBy: { scheduledOn: "asc" },
  });
  const byMonth = new Map<string, typeof visits>();
  for (const visit of visits) {
    const key = `${visit.scheduledOn.getFullYear()}-${String(visit.scheduledOn.getMonth() + 1).padStart(2, "0")}`;
    const list = byMonth.get(key) ?? [];
    list.push(visit);
    byMonth.set(key, list);
  }
  const keys = [...byMonth.keys()];

  return (
    <div className="stack">
      <header>
        <p className="kicker">Calendar</p>
        <h1>
          {year} and {year + 1}
        </h1>
        <p className="lede">Clinic dates in this year and the next. The reminder sits 30 days earlier, even when that day falls in the previous month.</p>
      </header>
      {keys.length === 0 ? <p>No clinic dates fall in this two-year span.</p> : null}
      {keys.map((key) => (
        <section key={key} className="panel">
          <h2>{key}</h2>
          <ul>
            {(byMonth.get(key) ?? []).map((visit) => (
              <li key={visit.id}>
                <Link href={`/desk/visits/${visit.id}`}>{formatDayTime(visit.scheduledOn)}</Link>
                {" · "}
                {visit.clinicName}
                {visit.reminder ? ` · reminder ${formatDayTime(visit.reminder.remindOn)}` : ""}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
