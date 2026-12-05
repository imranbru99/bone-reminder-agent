import { notFound, redirect } from "next/navigation";
import { VisitForm } from "@/components/forms";
import { activePeople, canEditVisit, canWriteAll } from "@/lib/access";
import { isoDate, isoTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit clinic date" };

export default async function EditVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const visit = await prisma.scanVisit.findUnique({ where: { id } });
  if (!visit) notFound();
  if (!canEditVisit(user, visit.userId)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <div className="stack">
      <header>
        <p className="kicker">Edit</p>
        <h1>{visit.clinicName}</h1>
        <p className="lede">Changing the date resets the 30-day reminder if the visit stays scheduled.</p>
      </header>
      <VisitForm
        id={visit.id}
        clinicName={visit.clinicName}
        placeNote={visit.placeNote}
        day={isoDate(visit.scheduledOn)}
        timeOfDay={isoTime(visit.scheduledOn)}
        status={visit.status}
        questionNote={visit.questionNote}
        ownerId={visit.userId}
        people={people}
      />
    </div>
  );
}
