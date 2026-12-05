import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Accounts</p>
        <h1>People on this install</h1>
        <SavedNote flag={one(query.saved)} text="Account list updated." />
      </header>
      {can(actor, "users.write") ? (
        <p>
          <Link className="btn" href="/admin/users/new">
            New account
          </Link>
        </p>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!can(actor, "users.delete") ? <p className="muted">Staff cannot delete users.</p> : null}
    </div>
  );
}
