import { NextResponse } from "next/server";
import { seesAllVisits } from "@/lib/access";
import { isoDateTime } from "@/lib/dates";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import { isVisitStatus } from "@/lib/visits";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const status = url.searchParams.get("status") || "";
  if (scope === "all" && !can(user, "export.visits") && !can(user, "visits.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  }
  const where: Prisma.ReminderWhereInput = scope === "all" ? {} : { userId: user.id };
  if (status) {
    if (!isVisitStatus(status)) return new NextResponse("Unknown status", { status: 400 });
    where.visit = { status };
  }
  const rows = await prisma.reminder.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      visit: true,
    },
    orderBy: [{ remindOn: "asc" }],
  });
  const csv = toCsv([
    ["clinic", "scheduled_on", "visit_status", "place_note", "remind_on", "reminder_status", "question_note", "person", "email"],
    ...rows.map((row) => [
      row.visit.clinicName,
      isoDateTime(row.visit.scheduledOn),
      row.visit.status,
      row.visit.placeNote,
      isoDateTime(row.remindOn),
      row.status,
      row.visit.questionNote,
      row.user.name,
      row.user.email,
    ]),
  ]);
  const filename = seesAllVisits(user) && scope === "all" ? "scan-year-all.csv" : "scan-year.csv";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
