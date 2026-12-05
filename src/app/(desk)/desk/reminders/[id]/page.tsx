import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusPill } from "@/components/bits";
import { canViewVisit } from "@/lib/access";
import { BRING_QUESTIONS } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { remindEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Reminder" };

export default async function ReminderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const reminder = await prisma.reminder.findUnique({
    where: { id },
    include: { visit: true, user: { select: { name: true, email: true, notifyOnVisit: true } } },
  });
  if (!reminder || !canViewVisit(user, reminder.userId)) notFound();
  const flag = await remindEnabled();
  return (
    <div className="stack">
      <header>
        <p className="kicker">Reminder</p>
        <h1>{formatDayTime(reminder.remindOn)}</h1>
        <p>
          <StatusPill status={reminder.status} kind="reminder" />
        </p>
      </header>
      <section className="panel">
        <p>
          Clinic date:{" "}
          <Link href={`/desk/visits/${reminder.visitId}`}>{formatDayTime(reminder.visit.scheduledOn)}</Link>
        </p>
        <p>{reminder.visit.clinicName}</p>
        <p>{BRING_QUESTIONS}</p>
        {reminder.note ? <p className="muted">{reminder.note}</p> : null}
        {reminder.sentAt ? <p className="muted">Notice written {formatDayTime(reminder.sentAt)}.</p> : null}
        <p className="muted">
          remindEnabled is {flag ? "on" : "off"}. This person {reminder.user.notifyOnVisit ? "allows" : "has paused"} visit
          notices.
        </p>
      </section>
    </div>
  );
}
