import Link from "next/link";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article className="wrap page">
      <p className="kicker">Journal</p>
      <h1>Notes on keeping a clinic date.</h1>
      <div className="stack">
        {posts.length === 0 ? <p>No posts are published yet.</p> : null}
        {posts.map((post) => (
          <article key={post.id} className="panel">
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
