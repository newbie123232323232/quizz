import type { Answer } from "@/lib/types";

export function answersForGuest(
  answers: Answer[],
  guestId: string,
  slotCount: number
): string[] {
  const texts = Array.from({ length: slotCount }, () => "");
  for (const a of answers) {
    if (a.guest_id === guestId && a.slot >= 0 && a.slot < slotCount) {
      texts[a.slot] = a.text;
    }
  }
  return texts;
}
