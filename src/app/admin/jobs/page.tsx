import Link from "next/link";
import { redirect } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { enqueueRemindJob, enqueueSweepJob, processJobs } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string; deferred?: string }>;
}) {
  const actor = await requireDesk();
  if (!can(actor, "jobs.read") && !can(actor, "jobs.process")) redirect("/forbidden");
  const query = await searchParams;
  const [jobs, visits] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { email: true } } } }),
    prisma.scanVisit.findMany({ orderBy: { scheduledOn: "asc" }, select: { id: true, clinicName: true, scheduledOn: true } }),
  ]);
  const processed = one(query.processed);
  const note =
    one(query.saved) === "1" && processed
      ? `Processed ${processed}. Completed ${one(query.completed)}. Failed ${one(query.failed)}. Deferred ${one(query.deferred)}.`
      : one(query.saved)
        ? "Job queue updated."
        : "";
  return (
    <div className="stack">
      <header>
        <p className="kicker">Jobs</p>
        <h1>SCAN_REMIND</h1>
        <p className="lede">The only job type is SCAN_REMIND. It writes a notice 30 days before a scheduled clinic date when remindEnabled is on.</p>
        <SavedNote flag={note ? "1" : ""} text={note} />
        {one(query.error) === "visit" ? <p className="note-bad">Choose a visit that already has a reminder.</p> : null}
      </header>
      {can(actor, "jobs.process") ? (
        <div className="grid-3">
          <form className="panel fields" action={enqueueRemindJob}>
            <label>
              Visit
              <select name="visitId" required defaultValue={visits[0]?.id ?? ""}>
                {visits.map((visit) => (
                  <option key={visit.id} value={visit.id}>
                    {visit.clinicName}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn" type="submit">
              Queue SCAN_REMIND
            </button>
          </form>
          <form className="panel" action={enqueueSweepJob}>
            <p>Queue a sweep of reminders that are already due.</p>
            <button className="btn" type="submit">
              Queue due sweep
            </button>
          </form>
          <form className="panel" action={processJobs}>
            <p>Run jobs whose run time has arrived.</p>
            <button className="btn" type="submit">
              Process due jobs
            </button>
          </form>
        </div>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>Run</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{formatWhen(job.runAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
