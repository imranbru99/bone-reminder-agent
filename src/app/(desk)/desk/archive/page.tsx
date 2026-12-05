import { redirect } from "next/navigation";
import { Empty } from "@/components/bits";
import { VisitTable } from "@/components/tables";
import { canReadVisits, seesAllVisits, visitWhere } from "@/lib/access";
import { startOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Archive" };

export default async function ArchivePage() {
  const user = await requireUser();
  if (!canReadVisits(user)) redirect("/forbidden");
  const today = startOfDay(new Date());
  const rows = await prisma.scanVisit.findMany({
    where: {
      AND: [
        visitWhere(user),
        {
          OR: [{ status: { in: ["attended", "cancelled", "moved"] } }, { scheduledOn: { lt: today } }],
        },
      ],
    },
    include: { reminder: true, user: { select: { name: true, email: true } } },
    orderBy: { scheduledOn: "desc" },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Archive</p>
        <h1>Dates that have left the upcoming list</h1>
        <p className="lede">Attended, cancelled, moved, or already past. A past scheduled row stays here until you update it.</p>
      </header>
      {rows.length === 0 ? (
        <Empty title="The archive is empty" body="Upcoming clinic dates stay on the year page until the day passes or the status changes." />
      ) : (
        <VisitTable rows={rows} showPerson={seesAllVisits(user)} />
      )}
    </div>
  );
}
