import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { QuestionForm } from "@/components/forms";
import { canEditVisit, canViewVisit } from "@/lib/access";
import { BRING_QUESTIONS } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Questions" };

export default async function QuestionsEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const visit = await prisma.scanVisit.findUnique({ where: { id } });
  if (!visit || !canViewVisit(user, visit.userId)) notFound();
  if (!canEditVisit(user, visit.userId)) redirect("/forbidden");
  return (
    <div className="stack">
      <header>
        <p className="kicker">{visit.clinicName}</p>
        <h1>{BRING_QUESTIONS}</h1>
        <p className="lede">Write the list you want in hand. Arrival, clothing, and who to call are enough. Leave clinical readings out.</p>
        <SavedNote flag={one(query.saved)} text="Questions saved." />
      </header>
      <QuestionForm id={visit.id} questionNote={visit.questionNote} />
      <p>
        <Link href={`/desk/visits/${visit.id}`}>Back to the visit</Link>
      </p>
    </div>
  );
}
