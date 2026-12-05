import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Create a year" };

export default function RegisterPage() {
  return (
    <article className="wrap page" style={{ maxWidth: "36rem" }}>
      <p className="kicker">Register</p>
      <h1>Open a member year.</h1>
      <p className="lede">New accounts are members. They can store their own clinic dates. Staff and admin seats are opened in the workshop.</p>
      <RegisterForm />
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </article>
  );
}
