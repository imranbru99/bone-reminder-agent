import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Quotes</p>
        <h1>Sample notes</h1>
        <p className="lede">These are sample lines for the public pages. They are not clinical outcomes.</p>
        <SavedNote flag={one(query.saved)} text="Quotes saved." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a quote of at least 12 characters." : ""} />
      </header>
      {rows.map((row) => (
        <form key={row.id} className="panel fields" action={saveTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <label>
            Name
            <input name="name" defaultValue={row.name} required />
          </label>
          <label>
            Role
            <input name="role" defaultValue={row.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={row.quote} required minLength={12} />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
          </label>
          <label className="check-list">
            <span>
              <input type="checkbox" name="published" defaultChecked={row.published} /> Published
            </span>
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`${row.id}-delete`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {row.name}
          </button>
        </form>
      ))}
      <form className="panel fields" action={saveTestimonial}>
        <h2>New quote</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required minLength={12} />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={rows.length} />
        </label>
        <label className="check-list">
          <span>
            <input type="checkbox" name="published" defaultChecked /> Published
          </span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
