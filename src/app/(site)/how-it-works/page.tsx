import { Article } from "@/components/shells";
import { BRING_QUESTIONS } from "@/lib/copy";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <Article
      kicker="How it works"
      title="Three steps, then a job."
      lede="You store a date the clinic already set. The year counts back 30 days. The job writes a notice if the flag is on."
    >
      <ol>
        <li>Sign in and add the clinic name, place note, date, and time from the card the clinic gave you.</li>
        <li>Scan Year saves a reminder on that date minus 30 days and queues a SCAN_REMIND job for that morning.</li>
        <li>
          When the job runs and remindEnabled is on, an in-app notice says: {BRING_QUESTIONS} If the flag is off, the
          date stays stored and the reminder is marked held.
        </li>
      </ol>
      <p>
        Mark the visit attended, cancelled, or moved when the plan changes. Only a scheduled visit can receive the
        notice. Changing the date resets a sent reminder so the new 30-day mark can run.
      </p>
    </Article>
  );
}
