import { Article } from "@/components/shells";

export const metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <Article
      kicker="Features"
      title="What the year actually keeps."
      lede="Every feature is about a stored clinic date, a 30-day reminder, or the account that holds them."
    >
      <h2>Clinic date</h2>
      <p>Each visit stores the clinic name, a place note, the date and time the clinic set, and a status.</p>
      <h2>Reminder</h2>
      <p>
        One reminder row sits 30 days before scheduledOn. Status is waiting, sent, or held. Held means the notice was
        skipped because remindEnabled is off, the person turned notices off, or the visit is no longer scheduled.
      </p>
      <h2>Question card</h2>
      <p>The visit page says bring questions to that visit. You can print the card and write the list in your own words.</p>
      <h2>CSV</h2>
      <p>Members download their own rows. Staff and admins with export permission can download every year on the install.</p>
      <h2>Roles</h2>
      <p>Admin, staff, and member. The Job table runs SCAN_REMIND. Audit rows record sign-in, edits, and notices.</p>
    </Article>
  );
}
