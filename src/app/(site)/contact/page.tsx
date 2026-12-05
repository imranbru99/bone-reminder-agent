import { ContactForm } from "@/components/forms";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const query = await searchParams;
  const user = await getSessionUser();
  return (
    <article className="wrap page">
      <p className="kicker">Contact</p>
      <h1>Write to the install.</h1>
      <p className="lede">
        Messages land in the workshop inbox. For the software itself, write to Imran Ahmed at me@imrandev.bd.
      </p>
      <SavedNote flag={one(query.sent)} text="Message received. Someone with inbox access can read it in the workshop." />
      <ContactForm name={user?.name ?? ""} email={user?.email ?? ""} />
    </article>
  );
}
