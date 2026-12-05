import Link from "next/link";
import { Logo, PageIntro } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { DISCLAIMER } from "@/lib/copy";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/about", "About"],
  ["/features", "Features"],
  ["/window", "Window"],
  ["/questions", "Questions"],
  ["/pricing", "Plans"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="mast">
      <div className="mast-row">
        <Logo />
        <nav className="mast-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} className="mast-tab" href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/desk">
              Open year
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p style={{ maxWidth: "40rem", margin: 0 }}>
          {DISCLAIMER} Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Install mail:{" "}
          {supportEmail}.
        </p>
        <nav aria-label="Footer" style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Access</Link>
          <a href="https://github.com/imranbru99">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

const DESK = [
  ["/desk", "Year"],
  ["/desk/visits", "Visits"],
  ["/desk/visits/new", "Add a date"],
  ["/desk/reminders", "Reminders"],
  ["/desk/calendar", "Calendar"],
  ["/desk/archive", "Archive"],
  ["/desk/guide", "Guide"],
  ["/desk/export", "CSV"],
  ["/desk/notifications", "Notices"],
  ["/desk/profile", "Profile"],
  ["/desk/settings", "Password"],
] as const;

function current(path: string, href: string, all: readonly string[]) {
  if (href === "/desk" || href === "/admin") return path === href;
  if (path === href) return true;
  const longer = all.some((item) => item !== href && item.length > href.length && item.startsWith(href) && (path === item || path.startsWith(`${item}/`)));
  if (longer) return false;
  return path.startsWith(`${href}/`);
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  const hrefs = DESK.map(([href]) => href);
  return (
    <div className="desk">
      <aside className="spine">
        <Logo light />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p style={{ margin: 0, opacity: 0.75, fontSize: "0.85rem" }}>{user.role}</p>
        <nav aria-label="Year desk">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href, hrefs) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Workshop
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="face">
        <div className="face-pad">{children}</div>
      </div>
    </div>
  );
}

const ADMIN = [
  ["/admin", "Overview"],
  ["/admin/visits", "Visits"],
  ["/admin/reminders", "Reminders"],
  ["/admin/export", "CSV"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/audit", "Audit"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  const hrefs = ADMIN.map(([href]) => href);
  return (
    <div>
      <div className="band">
        <strong>Scan Year workshop</strong>
        <div className="bar-actions">
          <span>{user.name}</span>
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/desk">
            Back to the year
          </Link>
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <div className="desk">
        <aside className="rail">
          <nav aria-label="Workshop">
            {ADMIN.map(([href, label]) => (
              <Link key={href} className="nav-link" href={href} aria-current={current(path, href, hrefs) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="ledger-pad">{children}</div>
      </div>
    </div>
  );
}

export function Article({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="wrap page">
      <PageIntro kicker={kicker} title={title} lede={lede} />
      <div className="prose">{children}</div>
    </article>
  );
}
