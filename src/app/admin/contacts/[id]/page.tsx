import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen, paragraphsOf } from "@/lib/format";
import { deleteContact } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) redirect("/admin/contacts");
  return (
    <article className="stack">
      <header>
        <p className="kicker">{formatWhen(row.createdAt)}</p>
        <h1>{row.subject}</h1>
        <p className="muted">
          {row.name} · {row.email}
        </p>
      </header>
      {paragraphsOf(row.message).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <form action={deleteContact}>
        <input type="hidden" name="id" value={row.id} />
        <button className="btn btn-ghost" type="submit">
          Delete message
        </button>
      </form>
    </article>
  );
}
