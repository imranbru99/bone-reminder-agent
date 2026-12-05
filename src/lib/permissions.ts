export const PERMISSIONS = [
  {
    key: "visits.read.own",
    name: "Read own year",
    description: "View the signed-in person clinic dates, reminders, and question notes.",
  },
  {
    key: "visits.write.own",
    name: "Edit own year",
    description: "Store and update the signed-in person clinic dates and question notes.",
  },
  {
    key: "visits.read.all",
    name: "Read every year",
    description: "View clinic dates for every person on this install.",
  },
  {
    key: "visits.write.all",
    name: "Edit every year",
    description: "Store and update clinic dates for any person. This does not change a role.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its clinic dates. Admins only. Staff cannot delete users.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot edit roles.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the SCAN_REMIND queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due SCAN_REMIND jobs and enqueue a reminder.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the remindEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit price list rows, sample quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.visits",
    name: "Export every year",
    description: "Download a CSV of every person clinic dates.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["visits.read.own", "visits.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  if (user.role === "STAFF" && (permission === "users.delete" || permission === "roles.write")) return false;
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
