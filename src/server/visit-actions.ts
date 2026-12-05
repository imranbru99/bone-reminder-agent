"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import {
  canEditVisit,
  canWriteAll,
  canWriteVisits,
  resolveOwnerId,
} from "@/lib/access";
import { remindOn } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueScanRemind } from "@/lib/jobs";
import { revalidateVisits } from "@/lib/revalidate";
import type { FormState } from "@/lib/types";
import { cleanText, parseVisit } from "@/lib/validators";
import { isVisitStatus } from "@/lib/visits";
import { requireUser } from "@/server/session";

function reminderPatch(status: string, dateChanged: boolean, previousStatus: string) {
  if (status !== "scheduled") {
    return {
      status: "held",
      note: "This visit is not scheduled, so no 30-day notice will be sent.",
    };
  }
  if (dateChanged || previousStatus !== "scheduled") {
    return {
      status: "waiting",
      sentAt: null,
      note: "Waiting until 30 days before the clinic date.",
    };
  }
  return null;
}

export async function saveVisit(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteVisits(actor)) return { error: "You cannot edit clinic dates." };
  const parsed = parseVisit(formData);
  if (!parsed.ok) return { error: parsed.error };
  const id = String(formData.get("id") || "");
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person on this install." };
  const lead = remindOn(parsed.data.scheduledOn);

  if (id) {
    const existing = await prisma.scanVisit.findUnique({ where: { id }, include: { reminder: true } });
    if (!existing || !canEditVisit(actor, existing.userId)) return { error: "That visit is not on your year." };
    const nextOwner = canWriteAll(actor) ? ownerId : existing.userId;
    const dateChanged = existing.scheduledOn.getTime() !== parsed.data.scheduledOn.getTime();
    const patch = reminderPatch(parsed.data.status, dateChanged, existing.status);
    await prisma.scanVisit.update({
      where: { id },
      data: {
        userId: nextOwner,
        clinicName: parsed.data.clinicName,
        placeNote: parsed.data.placeNote,
        scheduledOn: parsed.data.scheduledOn,
        status: parsed.data.status,
        questionNote: parsed.data.questionNote,
      },
    });
    await prisma.reminder.upsert({
      where: { visitId: id },
      update: {
        userId: nextOwner,
        remindOn: lead,
        ...(patch ?? {}),
      },
      create: {
        visitId: id,
        userId: nextOwner,
        remindOn: lead,
        status: parsed.data.status === "scheduled" ? "waiting" : "held",
        note:
          parsed.data.status === "scheduled"
            ? "Waiting until 30 days before the clinic date."
            : "This visit is not scheduled, so no 30-day notice will be sent.",
      },
    });
    if (parsed.data.status === "scheduled") {
      await enqueueScanRemind(id, actor.id, lead.getTime() > Date.now() ? lead : new Date());
    }
    await writeAudit(actor.id, "visit.update", "ScanVisit", id, `${parsed.data.clinicName} on the year.`);
    revalidateVisits(id);
    redirect(`/desk/visits/${id}?saved=1`);
  }

  const created = await prisma.scanVisit.create({
    data: {
      userId: ownerId,
      clinicName: parsed.data.clinicName,
      placeNote: parsed.data.placeNote,
      scheduledOn: parsed.data.scheduledOn,
      status: parsed.data.status,
      questionNote: parsed.data.questionNote,
      reminder: {
        create: {
          userId: ownerId,
          remindOn: lead,
          status: parsed.data.status === "scheduled" ? "waiting" : "held",
          note:
            parsed.data.status === "scheduled"
              ? "Waiting until 30 days before the clinic date."
              : "This visit is not scheduled, so no 30-day notice will be sent.",
        },
      },
    },
  });
  if (parsed.data.status === "scheduled") {
    await enqueueScanRemind(created.id, actor.id, lead.getTime() > Date.now() ? lead : new Date());
  }
  await writeAudit(actor.id, "visit.create", "ScanVisit", created.id, `Stored ${parsed.data.clinicName}.`);
  revalidateVisits(created.id);
  redirect(`/desk/visits/${created.id}?saved=1`);
}

export async function saveQuestions(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const questionNote = cleanText(formData.get("questionNote"), 2000);
  const existing = await prisma.scanVisit.findUnique({ where: { id } });
  if (!existing || !canEditVisit(actor, existing.userId)) return { error: "That visit is not on your year." };
  await prisma.scanVisit.update({ where: { id }, data: { questionNote } });
  await writeAudit(actor.id, "visit.questions", "ScanVisit", id, "Updated the question note.");
  revalidateVisits(id);
  redirect(`/desk/visits/${id}/questions?saved=1`);
}

export async function setVisitStatus(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!isVisitStatus(status)) redirect(`/desk/visits/${id}`);
  const existing = await prisma.scanVisit.findUnique({ where: { id }, include: { reminder: true } });
  if (!existing || !canEditVisit(actor, existing.userId)) redirect("/forbidden");
  const patch = reminderPatch(status, false, existing.status);
  await prisma.scanVisit.update({ where: { id }, data: { status } });
  if (existing.reminder && patch) {
    await prisma.reminder.update({
      where: { id: existing.reminder.id },
      data: patch,
    });
  }
  if (status === "scheduled") {
    const lead = existing.reminder?.remindOn ?? remindOn(existing.scheduledOn);
    await enqueueScanRemind(id, actor.id, lead.getTime() > Date.now() ? lead : new Date());
  }
  await writeAudit(actor.id, "visit.status", "ScanVisit", id, `Status set to ${status}.`);
  revalidateVisits(id);
  redirect(`/desk/visits/${id}?saved=1`);
}

export async function deleteVisit(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const existing = await prisma.scanVisit.findUnique({ where: { id } });
  if (!existing || !canEditVisit(actor, existing.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") redirect(`/desk/visits/${id}?error=confirm`);
  await prisma.scanVisit.delete({ where: { id } });
  await writeAudit(actor.id, "visit.delete", "ScanVisit", id, `Removed ${existing.clinicName}.`);
  revalidateVisits();
  redirect("/desk/visits?saved=1");
}
