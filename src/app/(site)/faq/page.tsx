import { Article } from "@/components/shells";

export const metadata = { title: "FAQ" };

const ITEMS = [
  ["Does Scan Year calculate bone density?", "No. There is no density field and no formula."],
  ["Does it diagnose osteoporosis?", "No. It stores a clinic date and a reminder. It does not diagnose anything."],
  ["What date do I store?", "The date and time the clinic already set for the bone-density appointment."],
  ["When is the reminder?", "Thirty days before that stored date."],
  ["What does the notice say?", "Bring questions to that visit."],
  ["What is remindEnabled?", "An install flag. Off skips the notice. The date remains stored."],
  ["What is SCAN_REMIND?", "The job type that writes the notice when a reminder is due and the flag is on."],
  ["Can staff edit roles?", "No. Role permission edits stay with admins."],
  ["Can staff delete users?", "No. Account deletion stays with admins."],
];

export default function FaqPage() {
  return (
    <Article kicker="FAQ" title="Straight answers." lede="Short notes about what this install does and what it refuses to do.">
      {ITEMS.map(([question, answer]) => (
        <section key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
    </Article>
  );
}
