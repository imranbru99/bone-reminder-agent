import { redirect } from "next/navigation";
import { BlogForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("blog.write");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  return (
    <div className="stack">
      <header>
        <p className="kicker">Journal</p>
        <h1>{post.title}</h1>
      </header>
      <BlogForm
        id={post.id}
        title={post.title}
        slug={post.slug}
        excerpt={post.excerpt}
        content={post.content}
        authorName={post.authorName}
        published={post.published}
      />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-ghost" type="submit">
          Delete post
        </button>
      </form>
    </div>
  );
}
