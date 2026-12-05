import { revalidatePath } from "next/cache";

export function revalidateVisits(id?: string) {
  revalidatePath("/desk");
  revalidatePath("/desk/visits");
  revalidatePath("/desk/reminders");
  revalidatePath("/desk/calendar");
  revalidatePath("/desk/archive");
  revalidatePath("/admin");
  revalidatePath("/admin/visits");
  revalidatePath("/admin/reminders");
  if (id) {
    revalidatePath(`/desk/visits/${id}`);
    revalidatePath(`/desk/visits/${id}/edit`);
    revalidatePath(`/desk/visits/${id}/questions`);
    revalidatePath(`/admin/visits/${id}`);
    revalidatePath(`/desk/reminders/${id}`);
  }
}
