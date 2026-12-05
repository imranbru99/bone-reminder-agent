import { redirect } from "next/navigation";
import { VISIT_STATUSES, visitStatusLabel } from "@/lib/visits";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Export" };

export default async function AdminExportPage() {
  const actor = await requireDesk();
  if (!can(actor, "export.visits") && !can(actor, "visits.read.all")) redirect("/forbidden");
  return (
    <div className="stack">
      <header>
        <p className="kicker">CSV</p>
        <h1>Export every year</h1>
        <p className="lede">The file lists clinic, scheduled time, status, place note, reminder time, reminder status, question note, person, and email.</p>
      </header>
      <form className="panel fields" action="/api/visits/export" method="get">
        <input type="hidden" name="scope" value="all" />
        <label>
          Status
          <select name="status" defaultValue="">
            <option value="">All statuses</option>
            {VISIT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {visitStatusLabel(status)}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Download CSV
        </button>
      </form>
    </div>
  );
}
