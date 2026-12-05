import { Article } from "@/components/shells";

export const metadata = { title: "Thirty-day window" };

export default function WindowPage() {
  return (
    <Article
      kicker="Window"
      title="Thirty days before the clinic date."
      lede="The only arithmetic in Scan Year is a calendar step: reminder date equals the stored clinic date minus 30 days."
    >
      <p>
        If the clinic set 20 March at 09:30, the reminder date is 18 February at 09:30. The SCAN_REMIND job waits until
        that reminder date. It does not run early just because someone opens the year.
      </p>
      <p>
        remindEnabled is an install flag. On means a due job may write an in-app notice. Off means the job marks the
        reminder held and leaves the clinic date untouched. A person can also turn visit notices off on their profile.
      </p>
      <p>This window is a reminder lead time. It is not a medical range and it is not a score.</p>
    </Article>
  );
}
