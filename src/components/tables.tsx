import Link from "next/link";
import { StatusPill } from "@/components/bits";
import { formatDayTime } from "@/lib/format";

export type VisitListRow = {
  id: string;
  clinicName: string;
  scheduledOn: Date;
  status: string;
  user: { name: string; email: string };
  reminder: { id: string; remindOn: Date; status: string } | null;
};

export function VisitTable({
  rows,
  showPerson,
  base = "/desk/visits",
}: {
  rows: VisitListRow[];
  showPerson: boolean;
  base?: string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Clinic date</th>
            <th>Clinic</th>
            <th>Status</th>
            <th>Reminder</th>
            <th>Notice</th>
            {showPerson ? <th>Person</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatDayTime(row.scheduledOn)}</Link>
              </td>
              <td>{row.clinicName}</td>
              <td>
                <StatusPill status={row.status} kind="visit" />
              </td>
              <td>{row.reminder ? formatDayTime(row.reminder.remindOn) : "Missing"}</td>
              <td>{row.reminder ? <StatusPill status={row.reminder.status} kind="reminder" /> : "—"}</td>
              {showPerson ? (
                <td>
                  {row.user.name}
                  <div className="muted">{row.user.email}</div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
