import Link from "next/link";
import { BRING_QUESTIONS } from "@/lib/copy";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <p className="kicker">Guide</p>
      <h1>Using the year desk</h1>
      <ol>
        <li>Add the clinic name and the date the clinic already set.</li>
        <li>Read the reminder row. It is always 30 days before that date.</li>
        <li>Write questions, then print the card. The page says: {BRING_QUESTIONS}</li>
        <li>Leave the visit as scheduled if you still plan to attend.</li>
        <li>Mark attended, cancelled, or moved when the plan changes. Those statuses hold the notice.</li>
        <li>Download a CSV when you want the rows outside the app.</li>
      </ol>
      <p>
        The workshop, for staff and admins, runs SCAN_REMIND and the remindEnabled flag.{" "}
        <Link href="/window">Read the public note on the 30-day window</Link>.
      </p>
    </article>
  );
}
