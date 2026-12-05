import { isoDate } from "@/lib/dates";
import { reminderStatusLabel, visitStatusLabel } from "@/lib/visits";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDayTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function visitLine(clinicName: string, when: Date, status: string) {
  return `${clinicName} · ${formatDayTime(when)} · ${visitStatusLabel(status)}`;
}

export function reminderLine(when: Date, status: string) {
  return `${formatDayTime(when)} · ${reminderStatusLabel(status)}`;
}

export function dayKey(date: Date) {
  return isoDate(date);
}

export function linesOf(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function paragraphsOf(value: string) {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}
