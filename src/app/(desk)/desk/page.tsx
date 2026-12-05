import Link from "next/link";
import { redirect } from "next/navigation";
import { StatusPill, YearStrip } from "@/components/bits";
import { BRING_QUESTIONS } from "@/lib/copy";
import { startOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { remindEnabled } from "@/lib/settings";
import { canReadVisits, seesAllVisits, visitWhere } from "@/lib/access";
import { requireUser } from "@/server/session";

export const metadata = { title: "Year" };

export default async function DeskHome() {
  const user = await requireUser();
  if (!canReadVisits(user)) redirect("/forbidden");
  const today = startOfDay(new Date());
  const where = visitWhere(user);
  const [upcoming, waiting, unread, flag] = await Promise.all([
    prisma.scanVisit.findMany({
      where: { ...where, status: "scheduled", scheduledOn: { gte: today } },
      include: { reminder: true, user: { select: { name: true, email: true } } },
      orderBy: { scheduledOn: "asc" },
      take: 6,
    }),
    prisma.reminder.count({ where: { status: "waiting", ...(seesAllVisits(user) ? {} : { userId: user.id }) } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    remindEnabled(),
  ]);
  const next = upcoming[0];

  return (
    <div className="stack">
      <header>
        <p className="kicker">{user.name}</p>
        <h1>Your year</h1>
        <p className="lede">
          {next
            ? `${next.clinicName} is on ${formatDayTime(next.scheduledOn)}. ${BRING_QUESTIONS}`
            : "No upcoming clinic date is stored yet."}
        </p>
        <p className="muted">
          remindEnabled is {flag ? "on" : "off"}. Waiting reminders: {waiting}. Unread notices: {unread}.
        </p>
      </header>
      <YearStrip scheduledOn={next?.scheduledOn} />
      {next ? (
        <article className="question-card">
          <p className="kicker">Next clinic date</p>
          <p className="bring">{BRING_QUESTIONS}</p>
          <p>
            <Link href={`/desk/visits/${next.id}`}>{formatDayTime(next.scheduledOn)}</Link>
            {" · "}
            <StatusPill status={next.status} kind="visit" />
          </p>
          {next.reminder ? (
            <p>
              Reminder {formatDayTime(next.reminder.remindOn)}{" "}
              <StatusPill status={next.reminder.status} kind="reminder" />
            </p>
          ) : null}
          {seesAllVisits(user) ? <p className="muted">{next.user.name}</p> : null}
        </article>
      ) : (
        <p>
          <Link className="btn" href="/desk/visits/new">
            Add a clinic date
          </Link>
        </p>
      )}
      {upcoming.length > 1 ? (
        <section>
          <h2>Also ahead</h2>
          <ul>
            {upcoming.slice(1).map((visit) => (
              <li key={visit.id}>
                <Link href={`/desk/visits/${visit.id}`}>
                  {formatDayTime(visit.scheduledOn)} · {visit.clinicName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
