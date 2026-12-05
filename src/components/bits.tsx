import Link from "next/link";
import { reminderStatusLabel, visitStatusLabel } from "@/lib/visits";

export function Logo({ light = false }: { light?: boolean }) {
  const ink = light ? "currentColor" : "#1c1917";
  return (
    <Link href="/" className="brand" style={light ? { color: "inherit" } : undefined}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect x="5" y="4" width="26" height="28" fill={light ? "none" : "#ffffff"} stroke={ink} strokeWidth="2" />
        <path d="M5 12 H31" stroke={ink} strokeWidth="2" />
        <path d="M12 4 V12" stroke={ink} strokeWidth="2" />
        <path d="M24 4 V12" stroke={ink} strokeWidth="2" />
        <rect x="11" y="18" width="14" height="8" fill={ink} />
      </svg>
      <strong>
        Scan <span>Year</span>
      </strong>
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return (
    <p className="note-ok" role="status">
      {text}
    </p>
  );
}

export function ErrorNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function Empty({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <p className="muted">{body}</p>
      {href && action ? (
        <Link className="btn" href={href}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function StatusPill({ status, kind }: { status: string; kind: "visit" | "reminder" }) {
  const label = kind === "visit" ? visitStatusLabel(status) : reminderStatusLabel(status);
  return <span className={`pill pill-${status}`}>{label}</span>;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function YearStrip({ scheduledOn, today = new Date() }: { scheduledOn?: Date | null; today?: Date }) {
  return (
    <ol className="year-strip" aria-label="Months of the year">
      {MONTHS.map((label, index) => {
        const visit = scheduledOn ? scheduledOn.getMonth() === index : false;
        const now = today.getMonth() === index;
        const className = visit ? "is-visit" : now ? "is-today" : undefined;
        return (
          <li key={label} className={className}>
            <span>
              {label}
              {visit ? " · visit" : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
