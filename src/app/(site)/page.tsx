import Link from "next/link";
import { YearStrip } from "@/components/bits";
import { BRING_QUESTIONS, DISCLAIMER } from "@/lib/copy";
import { linesOf } from "@/lib/format";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="wrap page stack">
      <section className="hero">
        <p className="kicker">Stone and white</p>
        <h1>The clinic date, kept on a stone year.</h1>
        <p className="lede">
          Store the date of a bone-density appointment the clinic already set. Scan Year places a reminder 30 days
          before. {BRING_QUESTIONS}
        </p>
        <p>{DISCLAIMER}</p>
        <YearStrip />
        <p className="muted">A dark stone marks the month of a stored clinic date. The quiet bar marks this month.</p>
        <div className="hero-actions">
          <Link className="btn" href="/register">
            Open a year
          </Link>
          <Link className="btn btn-ghost" href="/how-it-works">
            How the reminder works
          </Link>
        </div>
      </section>
      <section className="grid-3">
        <article className="card">
          <h2>The date they set</h2>
          <p>Write the clinic name, the place note, and the day and time already on the appointment card.</p>
        </article>
        <article className="card">
          <h2>Thirty days before</h2>
          <p>The reminder date is that clinic date minus 30 days. SCAN_REMIND writes a notice only when it is due.</p>
        </article>
        <article className="card">
          <h2>Questions in hand</h2>
          <p>{BRING_QUESTIONS} The question card is a list you wrote. It is not a reading of a scan.</p>
        </article>
      </section>
      {plans.length ? (
        <section>
          <h2>Plans on this install</h2>
          <div className="grid-3">
            {plans.map((plan) => (
              <article key={plan.id} className="card">
                <h3>{plan.name}</h3>
                <b>
                  {plan.price} <span style={{ fontSize: "1rem" }}>/ {plan.period}</span>
                </b>
                <p>{plan.description}</p>
                <ul>
                  {linesOf(plan.features).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p>
            <Link href="/pricing">Read the price list</Link>
          </p>
        </section>
      ) : null}
      {quotes.length ? (
        <section className="stack">
          <h2>Sample notes from this install</h2>
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="panel">
              <p>{quote.quote}</p>
              <p className="muted">
                {quote.name}, {quote.role}
              </p>
            </blockquote>
          ))}
        </section>
      ) : null}
    </div>
  );
}
