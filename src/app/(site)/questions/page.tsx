import { Article } from "@/components/shells";
import { BRING_QUESTIONS } from "@/lib/copy";

export const metadata = { title: "Questions" };

export default function QuestionsPage() {
  return (
    <Article
      kicker="Questions"
      title={BRING_QUESTIONS}
      lede="The question card is a list you write for yourself. It is about the visit logistics, not a reading of a scan."
    >
      <div className="question-card">
        <p className="kicker">On the visit page</p>
        <p className="bring">{BRING_QUESTIONS}</p>
        <ul>
          <li>Which entrance should I use?</li>
          <li>How early should I arrive?</li>
          <li>What should I wear so the visit can go ahead as booked?</li>
          <li>Who do I call if the clinic needs to move the date?</li>
          <li>May I bring this written list into the room?</li>
        </ul>
      </div>
      <p>
        Those lines are examples. Replace them with your own. Scan Year does not answer them and does not turn them
        into a density figure or a diagnosis.
      </p>
    </Article>
  );
}
