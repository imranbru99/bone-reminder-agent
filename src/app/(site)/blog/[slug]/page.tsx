import { notFound } from "next/navigation";
import { formatDay, paragraphsOf } from "@/lib/format";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, user] = await Promise.all([prisma.blogPost.findUnique({ where: { slug } }), getSessionUser()]);
  const allowed = user ? can(user, "blog.write") : false;
  if (!post || (!post.published && !allowed)) notFound();
  return (
    <article className="wrap page prose">
      <p className="kicker">{formatDay(post.publishedAt)}</p>
      <h1>{post.title}</h1>
      {!post.published ? <p className="note-ok">Draft. Only people who can edit the journal can see this.</p> : null}
      <p className="lede">{post.excerpt}</p>
      {paragraphsOf(post.content).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className="muted">{post.authorName}</p>
    </article>
  );
}
