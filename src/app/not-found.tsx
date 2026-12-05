import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Missing</p>
      <h1>That page is not on the year</h1>
      <p className="lede">The address does not match a public page, a clinic date, or a workshop ledger.</p>
      <Link className="btn" href="/">
        Back to Scan Year
      </Link>
    </main>
  );
}
