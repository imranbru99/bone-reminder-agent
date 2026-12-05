import { addDays, atClock, endOfDay, parseClock, parseDay, startOfDay } from "@/lib/dates";
import { isVisitStatus, type VisitStatus } from "@/lib/visits";

export type VisitInput = {
  clinicName: string;
  placeNote: string;
  scheduledOn: Date;
  status: VisitStatus;
  questionNote: string;
};

export function parseVisit(formData: FormData): { ok: true; data: VisitInput } | { ok: false; error: string } {
  const clinicName = cleanText(formData.get("clinicName"), 120);
  const placeNote = cleanText(formData.get("placeNote"), 180);
  const questionNote = cleanText(formData.get("questionNote"), 2000);
  const day = parseDay(String(formData.get("day") || ""));
  const timeOfDay = parseClock(String(formData.get("timeOfDay") || ""));
  const status = String(formData.get("status") || "scheduled");
  if (clinicName.length < 2) return { ok: false, error: "Enter the clinic name that already set this date." };
  if (!day) return { ok: false, error: "Enter the calendar date the clinic set." };
  if (!timeOfDay) return { ok: false, error: "Enter the time as HH:MM." };
  if (!isVisitStatus(status)) return { ok: false, error: "Choose scheduled, attended, cancelled, or moved." };
  const scheduledOn = atClock(day, timeOfDay);
  if (!scheduledOn) return { ok: false, error: "That time could not be read." };
  const now = new Date();
  if (scheduledOn < startOfDay(addDays(now, -730)) || scheduledOn > endOfDay(addDays(now, 1095))) {
    return { ok: false, error: "Keep the clinic date within two years back or three years ahead." };
  }
  return { ok: true, data: { clinicName, placeNote, scheduledOn, status, questionNote } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "")
    .trim()
    .slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  return safePath(typeof value === "string" ? value : undefined);
}

export function safePath(value: string | undefined, fallback = "/desk") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
