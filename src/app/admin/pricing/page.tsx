import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Price list" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Plans</p>
        <h1>Price list</h1>
        <p className="lede">One feature per line. This page does not charge a card.</p>
        <SavedNote flag={one(query.saved)} text="Price list saved." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a price." : ""} />
      </header>
      {rows.map((row) => (
        <form key={row.id} className="panel fields" action={savePlan}>
          <input type="hidden" name="id" value={row.id} />
          <label>
            Name
            <input name="name" defaultValue={row.name} required />
          </label>
          <label>
            Price
            <input name="price" defaultValue={row.price} required />
          </label>
          <label>
            Period
            <input name="period" defaultValue={row.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={row.description} />
          </label>
          <label>
            Features
            <textarea name="features" defaultValue={row.features} />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
          </label>
          <label className="check-list">
            <span>
              <input type="checkbox" name="highlighted" defaultChecked={row.highlighted} /> Highlighted
            </span>
          </label>
          <button className="btn" type="submit">
            Save plan
          </button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`${row.id}-delete`} action={deletePlan}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {row.name}
          </button>
        </form>
      ))}
      <form className="panel fields" action={savePlan}>
        <h2>New plan</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" defaultValue="year" />
        </label>
        <label>
          Description
          <textarea name="description" />
        </label>
        <label>
          Features
          <textarea name="features" />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={rows.length} />
        </label>
        <label className="check-list">
          <span>
            <input type="checkbox" name="highlighted" /> Highlighted
          </span>
        </label>
        <button className="btn" type="submit">
          Add plan
        </button>
      </form>
    </div>
  );
}
