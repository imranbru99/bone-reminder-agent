import Link from "next/link";
import { Article } from "@/components/shells";

export const metadata = { title: "When a page fails" };

export default function ServerErrorPage() {
  return (
    <Article
      kicker="If a page fails"
      title="There is no /500 route on this install."
      lede="When a view breaks, Scan Year shows a retry panel on that page. It does not send you to a separate 500 address."
    >
      <p>Use the try again button on the error panel. If the clinic date page failed, your stored date is still in SQLite.</p>
      <p>
        <Link href="/">Return home</Link>
      </p>
    </Article>
  );
}
