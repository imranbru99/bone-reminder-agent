import { SavedNote } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { one } from "@/lib/format";

export const metadata = { title: "Password" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Password</p>
        <h1>Change the password on this account</h1>
        <SavedNote flag={one(query.saved)} text="Password updated." />
      </header>
      <PasswordForm />
    </div>
  );
}
