import Link from "next/link";
import { redirect } from "next/navigation";
import { Empty, SavedNote } from "@/components/bits";
import { VisitTable } from "@/components/tables";
import { canReadVisits, seesAllVisits, visitWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { VISIT_STATUSES, isVisitStatus, visitStatusLabel } from "@/lib/visits";
import { requireUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Visits" };

export default async function VisitsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; saved?: string }> }) {
  const user = await requireUser();
  if (!canReadVisits(user)) redirect("/forbidden");
  const query = await searchParams;
  const q = one(query.q).trim();
  const status = one(query.status);
  const where: Prisma.ScanVisitWhereInput = { ...visitWhere(user) };
  if (q) where.clinicName = { contains: q };
  if (status && isVisitStatus(status)) where.status = status;
  const rows = await prisma.scanVisit.findMany({
    where,
    include: { reminder: true, user: { select: { name: true, email: true } } },
    orderBy: { scheduledOn: "asc" },
  });

  return (
    <div className="stack">
      <header>
        <p className="kicker">Visits</p>
        <h1>Clinic dates</h1>
        <SavedNote flag={one(query.saved)} text="The year was updated." />
      </header>
      <form className="row-actions" method="get">
        <label>
          Clinic
          <input name="q" defaultValue={q} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={isVisitStatus(status) ? status : ""}>
            <option value="">Any</option>
            {VISIT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {visitStatusLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/desk/visits/new">
          Add a date
        </Link>
      </form>
      {rows.length === 0 ? (
        <Empty title="No dates in this filter" body="Add the date the clinic already set, or clear the filter." href="/desk/visits/new" action="Add a date" />
      ) : (
        <VisitTable rows={rows} showPerson={seesAllVisits(user)} />
      )}
    </div>
  );
}
