import { redirect } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { LEAD_DAYS } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { saveSettings } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const actor = await requireDesk();
  if (!can(actor, "settings.write")) redirect("/forbidden");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <div className="stack">
      <header>
        <p className="kicker">Settings</p>
        <h1>Install flags</h1>
        <SavedNote flag={one(query.saved)} text="Settings saved." />
        <ErrorNote text={one(query.error) === "email" ? "Enter a valid support email." : ""} />
      </header>
      <form className="panel fields" action={saveSettings}>
        <label>
          Install name
          <input name="companyName" defaultValue={map.get("companyName") ?? "Scan Year"} required maxLength={80} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") ?? "hello@scanyear.test"} required />
        </label>
        <label className="check-list">
          <span>
            <input type="checkbox" name="remindEnabled" defaultChecked={(map.get("remindEnabled") ?? "true") === "true"} />{" "}
            remindEnabled
          </span>
        </label>
        <p className="muted">
          The reminder lead is always {LEAD_DAYS} days. Turning remindEnabled off skips the notice and keeps the clinic
          date.
        </p>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
