export const VISIT_STATUSES = ["scheduled", "attended", "cancelled", "moved"] as const;
export const REMINDER_STATUSES = ["waiting", "sent", "held"] as const;

export type VisitStatus = (typeof VISIT_STATUSES)[number];

export function isVisitStatus(value: string): value is VisitStatus {
  return (VISIT_STATUSES as readonly string[]).includes(value);
}

export function visitStatusLabel(status: string) {
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "attended":
      return "Attended";
    case "cancelled":
      return "Cancelled";
    case "moved":
      return "Moved";
    default:
      return status;
  }
}

export function reminderStatusLabel(status: string) {
  switch (status) {
    case "waiting":
      return "Waiting";
    case "sent":
      return "Sent";
    case "held":
      return "Held";
    default:
      return status;
  }
}
