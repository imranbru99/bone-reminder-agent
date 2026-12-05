import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <PageIntro
        kicker="Not allowed"
        title="This part of the year is closed to your role."
        lede="Members keep their own clinic dates. Editing roles and deleting accounts stay with admins. Staff can work the rest of the workshop."
      />
      <Link className="btn" href="/desk">
        Back to your year
      </Link>
    </main>
  );
}
