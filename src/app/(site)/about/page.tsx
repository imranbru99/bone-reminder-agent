import { Article } from "@/components/shells";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <Article
      kicker="About"
      title="A year book for a date the clinic already chose."
      lede="Scan Year is a private install for keeping that date visible, with a reminder 30 days before it."
    >
      <p>
        People lose appointment cards. The clinic still has the date. This app gives that date a place on a stone year:
        clinic name, place note, day, time, and a short list of questions to carry in.
      </p>
      <p>
        The reminder is not a new appointment. It is a notice, 30 days earlier, that says to bring questions to that
        visit. A background job named SCAN_REMIND writes the notice when the remindEnabled flag is on.
      </p>
      <p>
        Staff can help keep dates tidy. Staff cannot edit roles and cannot delete users. Admins hold those two
        permissions.
      </p>
      <h2>What stays out</h2>
      <p>
        There is no field for a scan reading, no density figure, and no diagnosis. If you want a clinical opinion, ask
        the clinic at the visit you already have.
      </p>
    </Article>
  );
}
