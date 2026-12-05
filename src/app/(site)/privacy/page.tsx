import { Article } from "@/components/shells";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Article kicker="Privacy" title="What this install stores." lede="Scan Year keeps account details and clinic dates on a local SQLite file.">
      <p>An account stores a name, email, password hash, optional phone, optional address, role, and whether visit notices are allowed.</p>
      <p>
        A visit stores the clinic name, a place note, the date and time, a status, and the question note you typed. A
        reminder stores the date 30 days before and whether a notice was sent, is waiting, or was held.
      </p>
      <p>Notices, audit rows, contact messages, journal posts, and job payloads are stored too. There are no scan images and no density values.</p>
      <p>Passwords are hashed with bcrypt. Sessions are signed with jose and kept in an httpOnly cookie for seven days.</p>
    </Article>
  );
}
