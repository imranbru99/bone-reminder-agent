import { writeAudit } from "@/lib/audit";
import { BRING_QUESTIONS } from "@/lib/copy";
import { remindOn } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { remindEnabled } from "@/lib/settings";

type JobOutcome = { done: true; message: string } | { done: false; runAt: Date; message: string };

function parsePayload(payload: string) {
  try {
    const value = JSON.parse(payload) as { visitId?: unknown; scope?: unknown };
    return {
      visitId: typeof value.visitId === "string" ? value.visitId : "",
      scope: value.scope === "due" ? "due" : "",
    };
  } catch {
    return { visitId: "", scope: "" };
  }
}

export async function remindVisit(visitId: string, actorId: string | null): Promise<JobOutcome> {
  let visit = await prisma.scanVisit.findUnique({
    where: { id: visitId },
    include: { reminder: true, user: true },
  });
  if (!visit) throw new Error("Visit not found.");
  if (!visit.reminder) {
    await prisma.reminder.create({
      data: {
        visitId: visit.id,
        userId: visit.userId,
        remindOn: remindOn(visit.scheduledOn),
        status: "waiting",
        note: "Waiting until 30 days before the clinic date.",
      },
    });
    visit = await prisma.scanVisit.findUnique({
      where: { id: visitId },
      include: { reminder: true, user: true },
    });
  }
  if (!visit?.reminder) throw new Error("This visit has no reminder row.");

  if (visit.reminder.remindOn.getTime() > Date.now() + 5000) {
    return {
      done: false,
      runAt: visit.reminder.remindOn,
      message: "The 30-day reminder date is still ahead. No notice was sent.",
    };
  }

  if (visit.reminder.status === "sent") {
    return { done: true, message: "Notice was already sent for this visit." };
  }

  if (visit.status !== "scheduled") {
    await prisma.reminder.update({
      where: { id: visit.reminder.id },
      data: { status: "held", note: "This visit is not scheduled, so no notice was sent." },
    });
    return { done: true, message: `Visit status is ${visit.status}. No notice was sent.` };
  }

  const flag = await remindEnabled();
  if (!flag) {
    await prisma.reminder.update({
      where: { id: visit.reminder.id },
      data: {
        status: "held",
        note: "remindEnabled is off. The clinic date stays stored. No notice was sent.",
      },
    });
    return {
      done: true,
      message: "remindEnabled is off. The clinic date stays stored. No notice was sent.",
    };
  }

  if (!visit.user.active || !visit.user.notifyOnVisit) {
    await prisma.reminder.update({
      where: { id: visit.reminder.id },
      data: { status: "held", note: "Visit notices are off for this person. No notice was sent." },
    });
    return { done: true, message: "Visit notices are off for this person. No notice was sent." };
  }

  const when = formatDayTime(visit.scheduledOn);
  await prisma.notification.create({
    data: {
      userId: visit.userId,
      title: BRING_QUESTIONS,
      body: `${visit.clinicName} is on ${when}. The clinic already set this date. ${BRING_QUESTIONS}`,
    },
  });
  await prisma.reminder.update({
    where: { id: visit.reminder.id },
    data: { status: "sent", sentAt: new Date(), note: "Notice written. Bring questions to that visit." },
  });
  await writeAudit(actorId, "reminder.notice", "ScanVisit", visit.id, "Wrote a notice: bring questions to that visit.");
  return { done: true, message: `${BRING_QUESTIONS} Notice written for ${visit.clinicName} on ${when}.` };
}

async function runDueSweep(actorId: string | null): Promise<JobOutcome> {
  const rows = await prisma.reminder.findMany({
    where: {
      status: { in: ["waiting", "held"] },
      remindOn: { lte: new Date() },
      visit: { status: "scheduled" },
    },
    select: { visitId: true },
    take: 50,
  });
  if (!rows.length) return { done: true, message: "No clinic reminders were due." };
  const lines: string[] = [];
  for (const row of rows) {
    const outcome = await remindVisit(row.visitId, actorId);
    lines.push(outcome.message);
  }
  return { done: true, message: lines.join("\n") };
}

async function runJob(type: string, payload: string, actorId: string | null): Promise<JobOutcome> {
  if (type !== "SCAN_REMIND") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parsePayload(payload);
  if (parsed.scope === "due") return runDueSweep(actorId);
  if (!parsed.visitId) throw new Error("SCAN_REMIND needs a visitId.");
  return remindVisit(parsed.visitId, actorId);
}

export async function enqueueScanRemind(visitId: string, createdById: string, runAt: Date) {
  const pending = await prisma.job.findMany({
    where: { type: "SCAN_REMIND", status: "pending" },
    select: { id: true, payload: true },
  });
  const match = pending.find((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { visitId?: string; scope?: string };
      return parsed.visitId === visitId && !parsed.scope;
    } catch {
      return false;
    }
  });
  if (match) {
    await prisma.job.update({ where: { id: match.id }, data: { runAt } });
    return { id: match.id, created: false };
  }
  const job = await prisma.job.create({
    data: {
      type: "SCAN_REMIND",
      payload: JSON.stringify({ visitId }),
      status: "pending",
      runAt,
      createdById,
    },
  });
  return { id: job.id, created: true };
}

export async function enqueueDueSweep(createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "SCAN_REMIND", status: "pending" },
    select: { id: true, payload: true },
  });
  const match = pending.find((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { scope?: string };
      return parsed.scope === "due";
    } catch {
      return false;
    }
  });
  if (match) return { id: match.id, created: false };
  const job = await prisma.job.create({
    data: {
      type: "SCAN_REMIND",
      payload: JSON.stringify({ scope: "due" }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
  return { id: job.id, created: true };
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0, deferred: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const outcome = await runJob(job.type, job.payload, job.createdById);
      if (!outcome.done) {
        await prisma.job.update({
          where: { id: job.id },
          data: {
            status: "pending",
            runAt: outcome.runAt,
            result: outcome.message.slice(0, 4000),
            lastError: "",
            attempts: { decrement: 1 },
          },
        });
        summary.deferred += 1;
        continue;
      }
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: outcome.message.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
