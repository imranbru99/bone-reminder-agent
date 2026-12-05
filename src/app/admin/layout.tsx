import { headers } from "next/headers";
import { AdminShell } from "@/components/shells";
import { requireDesk } from "@/server/session";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <AdminShell user={user} path={path}>
      <div id="main">{children}</div>
    </AdminShell>
  );
}
