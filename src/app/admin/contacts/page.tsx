import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Messages</p>
        <h1>Contact inbox</h1>
        <SavedNote flag={one(query.saved)} text="Inbox updated." />
      </header>
      {rows.length === 0 ? <p>No messages yet.</p> : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>From</th>
              <th>Subject</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>
                  {row.name}
                  <div className="muted">{row.email}</div>
                </td>
                <td>
                  <Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
