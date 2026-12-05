import { linesOf } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap page">
      <p className="kicker">Plans</p>
      <h1>A price list, not a checkout.</h1>
      <p className="lede">
        These figures describe the install. Scan Year does not take a card on this page. Ask the person who runs the
        install if you need a staff seat.
      </p>
      <div className="grid-3">
        {plans.map((plan) => (
          <article key={plan.id} className="card" style={plan.highlighted ? { borderColor: "#1c1917" } : undefined}>
            <h2>{plan.name}</h2>
            <p>
              <strong>
                {plan.price} / {plan.period}
              </strong>
            </p>
            <p>{plan.description}</p>
            <ul>
              {linesOf(plan.features).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </article>
  );
}
