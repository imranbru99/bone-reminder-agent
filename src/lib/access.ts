import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllVisits(user: SessionUser) {
  return can(user, "visits.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "visits.write.all");
}

export function canWriteVisits(user: SessionUser) {
  return can(user, "visits.write.own") || can(user, "visits.write.all");
}

export function canReadVisits(user: SessionUser) {
  return can(user, "visits.read.own") || can(user, "visits.read.all");
}

export function visitWhere(user: SessionUser): Prisma.ScanVisitWhereInput {
  return seesAllVisits(user) ? {} : { userId: user.id };
}

export function reminderWhere(user: SessionUser): Prisma.ReminderWhereInput {
  return seesAllVisits(user) ? {} : { userId: user.id };
}

export function canEditVisit(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "visits.write.own") && user.id === ownerId;
}

export function canViewVisit(user: SessionUser, ownerId: string) {
  if (seesAllVisits(user)) return true;
  return can(user, "visits.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
