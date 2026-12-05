"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const notifyOnVisit = formData.get("notifyOnVisit") === "on";
  if (name.length < 2) return { error: "Enter the name you want on the year." };

  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address, notifyOnVisit },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, "Updated profile details.");
  revalidatePath("/desk/profile");
  revalidatePath("/desk");
  redirect("/desk/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) return { error: "Account not found." };
  const match = await bcrypt.compare(current, user.passwordHash);
  if (!match) return { error: "The current password does not match." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  await writeAudit(actor.id, "profile.password", "User", actor.id, "Changed password.");
  redirect("/desk/settings?saved=1");
}

export async function markNotification(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const notice = await prisma.notification.findUnique({ where: { id } });
  if (!notice || notice.userId !== actor.id) redirect("/desk/notifications");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  revalidatePath("/desk/notifications");
  redirect("/desk/notifications");
}

export async function markAllNotifications() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  revalidatePath("/desk/notifications");
  redirect("/desk/notifications");
}
