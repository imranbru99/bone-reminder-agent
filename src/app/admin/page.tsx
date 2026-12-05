import Link from "next/link";
import { prisma } from "@/lib/db";
import { remindEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Workshop" };

export default async function AdminHome() {
  await requireDesk();
  const [users, visits, waiting, jobs, messages, flag] = await Promise.all([
    prisma.user.count(),
    prisma.scanVisit.count(),
    prisma.reminder.count({ where: { status: "waiting" } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    remindEnabled(),
  ]);
  const cards = [
    ["Accounts", users, "/admin/users"],
    ["Clinic dates", visits, "/admin/visits"],
    ["Waiting reminders", waiting, "/admin/reminders"],
    ["Pending jobs", jobs, "/admin/jobs"],
    ["Messages", messages, "/admin/contacts"],
  ] as const;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Workshop</p>
        <h1>Scan Year</h1>
        <p className="lede">remindEnabled is {flag ? "on" : "off"}. The flag skips notices. It does not erase a clinic date.</p>
      </header>
      <div className="stat-row">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="card">
            <span className="muted">{label}</span>
            <b>{value}</b>
          </Link>
        ))}
      </div>
    </div>
  );
}
