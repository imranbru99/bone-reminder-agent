import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, one } from "@/lib/format";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <header>
        <p className="kicker">Media</p>
        <h1>Register</h1>
        <p className="lede">This is a list of names and paths. It does not upload a scan image, and Scan Year does not store scan files.</p>
        <SavedNote flag={one(query.saved)} text="Register updated." />
        <ErrorNote text={one(query.error) === "fields" ? "Enter a name and a path." : ""} />
      </header>
      <form className="panel fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required maxLength={120} />
        </label>
        <label>
          Path
          <input name="path" required maxLength={180} placeholder="/notes/question-card.txt" />
        </label>
        <label>
          Mime
          <input name="mime" defaultValue="text/plain" maxLength={80} />
        </label>
        <label>
          Note
          <input name="note" maxLength={400} />
        </label>
        <button className="btn" type="submit">
          Add row
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>Added</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.name}
                  <div className="muted">{row.note}</div>
                </td>
                <td>
                  {row.path}
                  <div className="muted">{row.mime}</div>
                </td>
                <td>{formatDay(row.createdAt)}</td>
                <td>
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="btn btn-ghost" type="submit">
                      Remove
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
