import Link from "next/link";
import { Empty, SavedNote } from "@/components/bits";
import { VisitTable } from "@/components/tables";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { VISIT_STATUSES, isVisitStatus, visitStatusLabel } from "@/lib/visits";
import { requireDesk } from "@/server/session";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "All visits" };

export default async function AdminVisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string }>;
}) {
  await requireDesk();
  const query = await searchParams;
  const q = one(query.q).trim();
  const status = one(query.status);
  const where: Prisma.ScanVisitWhereInput = {};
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
        <h1>Every clinic date</h1>
        <SavedNote flag={one(query.saved)} text="Updated." />
      </header>
      <form className="row-actions" method="get">
        <input name="q" defaultValue={q} aria-label="Clinic" placeholder="Clinic name" />
        <select name="status" defaultValue={isVisitStatus(status) ? status : ""} aria-label="Status">
          <option value="">Any status</option>
          {VISIT_STATUSES.map((item) => (
            <option key={item} value={item}>
              {visitStatusLabel(item)}
            </option>
          ))}
        </select>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/desk/visits/new">
          Add a date
        </Link>
      </form>
      {rows.length === 0 ? (
        <Empty title="No clinic dates" body="Add one from the year desk." href="/desk/visits/new" action="Add a date" />
      ) : (
        <VisitTable rows={rows} showPerson base="/admin/visits" />
      )}
    </div>
  );
}
