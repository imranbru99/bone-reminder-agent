import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorNote, SavedNote, StatusPill, YearStrip } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { canEditVisit, canViewVisit } from "@/lib/access";
import { BRING_QUESTIONS } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { formatDayTime, one, paragraphsOf } from "@/lib/format";
import { VISIT_STATUSES } from "@/lib/visits";
import { deleteVisit, setVisitStatus } from "@/server/visit-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Visit" };

const ERRORS: Record<string, string> = {
  confirm: "Check the box before removing this clinic date.",
};

export default async function VisitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const visit = await prisma.scanVisit.findUnique({
    where: { id },
    include: { reminder: true, user: { select: { name: true, email: true } } },
  });
  if (!visit || !canViewVisit(user, visit.userId)) notFound();
  const editable = canEditVisit(user, visit.userId);

  return (
    <div className="stack">
      <header>
        <p className="kicker">{visit.user.name}</p>
        <h1>{visit.clinicName}</h1>
        <p className="lede">{formatDayTime(visit.scheduledOn)}</p>
        <p>
          <StatusPill status={visit.status} kind="visit" />
        </p>
        <SavedNote flag={one(query.saved)} text="Saved." />
        <ErrorNote text={ERRORS[one(query.error)] || ""} />
      </header>
      <YearStrip scheduledOn={visit.scheduledOn} />
      <article className="question-card">
        <p className="kicker">For the visit</p>
        <p className="bring">{BRING_QUESTIONS}</p>
        {visit.questionNote ? (
          paragraphsOf(visit.questionNote).map((paragraph) => <p key={paragraph}>{paragraph}</p>)
        ) : (
          <p>No questions are written yet. You can still bring questions to that visit.</p>
        )}
        {visit.placeNote ? <p className="muted">{visit.placeNote}</p> : null}
        <div className="row-actions no-print">
          <PrintButton />
          {editable ? (
            <Link className="btn" href={`/desk/visits/${visit.id}/questions`}>
              Write questions
            </Link>
          ) : null}
        </div>
      </article>
      {visit.reminder ? (
        <section className="panel">
          <h2>Reminder, 30 days before</h2>
          <p>
            {formatDayTime(visit.reminder.remindOn)} <StatusPill status={visit.reminder.status} kind="reminder" />
          </p>
          {visit.reminder.note ? <p className="muted">{visit.reminder.note}</p> : null}
          <p>
            <Link href={`/desk/reminders/${visit.reminder.id}`}>Open the reminder</Link>
          </p>
        </section>
      ) : null}
      {editable ? (
        <section className="stack no-print">
          <div className="row-actions">
            <Link className="btn btn-ghost" href={`/desk/visits/${visit.id}/edit`}>
              Edit date
            </Link>
            {VISIT_STATUSES.map((status) => (
              <form key={status} action={setVisitStatus}>
                <input type="hidden" name="id" value={visit.id} />
                <input type="hidden" name="status" value={status} />
                <button className="btn btn-ghost" type="submit">
                  Mark {status}
                </button>
              </form>
            ))}
          </div>
          <form className="panel fields" action={deleteVisit}>
            <input type="hidden" name="id" value={visit.id} />
            <label className="check-list">
              <span>
                <input type="checkbox" name="confirm" /> Remove this clinic date and its reminder
              </span>
            </label>
            <button className="btn" type="submit">
              Remove
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
