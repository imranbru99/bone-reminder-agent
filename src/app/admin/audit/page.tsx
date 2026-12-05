import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  const actor = await requireDesk();
  if (!can(actor, "audit.read")) redirect("/forbidden");
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { actor: { select: { email: true } } },
  });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Audit</p>
        <h1>What changed</h1>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Action</th>
              <th>Detail</th>
              <th>Actor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>
                  {row.action}
                  <div className="muted">
                    {row.entity} {row.entityId ?? ""}
                  </div>
                </td>
                <td>{row.detail}</td>
                <td>{row.actor?.email ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
