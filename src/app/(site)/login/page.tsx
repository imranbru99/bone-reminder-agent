import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safePath } from "@/lib/validators";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safePath(query.next);
  return (
    <article className="wrap page" style={{ maxWidth: "36rem" }}>
      <p className="kicker">Sign in</p>
      <h1>Open your year.</h1>
      <p className="lede">Use the account on this install. Demo passwords are listed in the README.</p>
      <LoginForm next={next} />
      <p>
        Need a year? <Link href="/register">Create a member account</Link>
      </p>
    </article>
  );
}
