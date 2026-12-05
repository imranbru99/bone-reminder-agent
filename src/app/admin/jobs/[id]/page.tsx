import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata = { title: "Job" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const actor = await requireDesk();
  if (!can(actor, "jobs.read") && !can(actor, "jobs.process")) redirect("/forbidden");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  const queued = one(query.saved) === "queued";
  return (
    <div className="stack">
      <header>
        <p className="kicker">{job.type}</p>
        <h1>{job.status}</h1>
        <SavedNote flag={one(query.saved) === "1" ? "1" : ""} text="Job queued." />
        <SavedNote flag={queued ? "1" : ""} text="A matching SCAN_REMIND job was already waiting. Its run time was refreshed." />
      </header>
      <dl className="panel">
        <div>
          <dt>Run at</dt>
          <dd>{formatWhen(job.runAt)}</dd>
        </div>
        <div>
          <dt>Attempts</dt>
          <dd>{job.attempts}</dd>
        </div>
        <div>
          <dt>Created by</dt>
          <dd>{job.createdBy?.email ?? "System"}</dd>
        </div>
        <div>
          <dt>Payload</dt>
          <dd>
            <pre>{job.payload}</pre>
          </dd>
        </div>
        {job.result ? (
          <div>
            <dt>Result</dt>
            <dd>{job.result}</dd>
          </div>
        ) : null}
        {job.lastError ? (
          <div>
            <dt>Error</dt>
            <dd>{job.lastError}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
