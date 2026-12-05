import { Article } from "@/components/shells";
import { DISCLAIMER } from "@/lib/copy";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <Article kicker="Disclaimer" title="A reminder, not a reading." lede={DISCLAIMER}>
      <p>Do not use Scan Year to decide whether a scan result is high, low, or anything else. It cannot do that.</p>
      <p>Do not use it to decide on treatment, supplements, or whether to attend. Attendance is between you and the clinic that set the date.</p>
      <p>If the date on the card and the date in Scan Year disagree, trust the clinic and update the stored date.</p>
    </Article>
  );
}
