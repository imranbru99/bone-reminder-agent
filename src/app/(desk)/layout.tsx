import { headers } from "next/headers";
import { DeskShell } from "@/components/shells";
import { requireUser } from "@/server/session";

export const metadata = { robots: { index: false, follow: false } };

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <DeskShell user={user} path={path}>
      <div id="main">{children}</div>
    </DeskShell>
  );
}
