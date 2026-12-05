import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name === "USER");
  const member = visible.find((role) => role.name === "USER") ?? visible[0];
  return (
    <div className="stack">
      <header>
        <p className="kicker">Accounts</p>
        <h1>New account</h1>
        <p className="lede">Staff can open member accounts. Assigning admin, editing roles, and deleting users stay with admins.</p>
      </header>
      <UserForm
        name=""
        email=""
        phone=""
        address=""
        roleId={member?.id ?? ""}
        active
        notifyOnVisit
        roles={visible}
        lockRole={actor.role !== "ADMIN"}
      />
    </div>
  );
}
