import { redirect } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can, STAFF_EXCLUDED } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) redirect("/admin/roles");
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");
  const blocked = new Set<string>(STAFF_EXCLUDED);

  return (
    <div className="stack">
      <header>
        <p className="kicker">Role</p>
        <h1>{role.name}</h1>
        <SavedNote flag={one(query.saved)} text="Role saved." />
        <ErrorNote text={one(query.error) === "description" ? "Describe the role in at least 8 characters." : ""} />
        {!editable ? <p className="muted">Staff cannot edit roles. This page is read only for you.</p> : null}
      </header>
      {editable ? (
        <form className="panel fields" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} maxLength={400} />
          </label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => {
              const locked = role.name === "STAFF" && blocked.has(permission.key);
              return (
                <label key={permission.id} className="inline-check">
                  <input
                    type="checkbox"
                    name="permissionId"
                    value={permission.id}
                    defaultChecked={held.has(permission.id) && !locked}
                    disabled={locked}
                  />
                  <span>
                    <strong>{permission.name}</strong>
                    <span className="muted">
                      {" "}
                      {permission.key}. {permission.description}
                      {locked ? " Staff cannot hold this." : ""}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <div className="panel">
          <p>{role.description}</p>
          <ul>
            {permissions
              .filter((permission) => held.has(permission.id))
              .map((permission) => (
                <li key={permission.id}>
                  {permission.name} ({permission.key})
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
