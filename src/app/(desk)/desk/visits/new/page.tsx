import { redirect } from "next/navigation";
import { VisitForm } from "@/components/forms";
import { activePeople, canWriteAll, canWriteVisits } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a clinic date" };

export default async function NewVisitPage() {
  const user = await requireUser();
  if (!canWriteVisits(user)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  const today = isoDate(new Date());
  return (
    <div className="stack">
      <header>
        <p className="kicker">New</p>
        <h1>Store a clinic date</h1>
        <p className="lede">Use the day and time the clinic already set. A reminder is placed 30 days before it.</p>
      </header>
      <VisitForm
        clinicName=""
        placeNote=""
        day={today}
        timeOfDay="09:30"
        status="scheduled"
        questionNote=""
        ownerId={user.id}
        people={people}
      />
    </div>
  );
}
