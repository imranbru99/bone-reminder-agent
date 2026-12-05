import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusPill } from "@/components/bits";
import { BRING_QUESTIONS } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { formatDayTime, paragraphsOf } from "@/lib/format";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Visit record" };

export default async function AdminVisitPage({ params }: { params: Promise<{ id: string }> }) {
  await requireDesk();
  const { id } = await params;
  const visit = await prisma.scanVisit.findUnique({
    where: { id },
    include: { reminder: true, user: true },
  });
  if (!visit) notFound();
  return (
    <div className="stack">
      <header>
        <p className="kicker">{visit.user.email}</p>
        <h1>{visit.clinicName}</h1>
        <p className="lede">{formatDayTime(visit.scheduledOn)}</p>
        <p>
          <StatusPill status={visit.status} kind="visit" />
        </p>
      </header>
      <article className="question-card">
        <p className="bring">{BRING_QUESTIONS}</p>
        {visit.questionNote ? paragraphsOf(visit.questionNote).map((paragraph) => <p key={paragraph}>{paragraph}</p>) : <p>No question note yet.</p>}
      </article>
      {visit.reminder ? (
        <p>
          Reminder {formatDayTime(visit.reminder.remindOn)} <StatusPill status={visit.reminder.status} kind="reminder" />
        </p>
      ) : (
        <p>No reminder row.</p>
      )}
      <p className="muted">{visit.placeNote}</p>
      <div className="row-actions">
        <Link className="btn" href={`/desk/visits/${visit.id}`}>
          Open on the year desk
        </Link>
        <Link className="btn btn-ghost" href={`/desk/visits/${visit.id}/edit`}>
          Edit date
        </Link>
      </div>
    </div>
  );
}
