import { VISIT_STATUSES, visitStatusLabel } from "@/lib/visits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.visits") || can(user, "visits.read.all");
  return (
    <div className="stack">
      <header>
        <p className="kicker">CSV</p>
        <h1>Download clinic dates</h1>
        <p className="lede">
          Columns are clinic, scheduled time, visit status, place note, reminder time, reminder status, question note,
          person, and email.
        </p>
      </header>
      <form className="panel fields" action="/api/visits/export" method="get">
        <input type="hidden" name="scope" value="own" />
        <label>
          Status
          <select name="status" defaultValue="">
            <option value="">All of your rows</option>
            {VISIT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {visitStatusLabel(status)}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Download your CSV
        </button>
      </form>
      {all ? (
        <form className="panel fields" action="/api/visits/export" method="get">
          <input type="hidden" name="scope" value="all" />
          <p>Staff and admins can download every year on this install.</p>
          <button className="btn" type="submit">
            Download every year
          </button>
        </form>
      ) : null}
    </div>
  );
}
