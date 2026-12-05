import { SavedNote } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="stack">
      <header>
        <p className="kicker">Profile</p>
        <h1>{user.name}</h1>
        <p className="muted">{user.email}</p>
        <SavedNote flag={one(query.saved)} text="Profile saved." />
      </header>
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnVisit={user.notifyOnVisit} />
    </div>
  );
}
