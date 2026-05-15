import { getSlotCount } from "@/lib/slots";

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function isAnswerCorrect(guestText: string, correctText: string): boolean {
  return normalizeAnswer(guestText) === normalizeAnswer(correctText);
}

export function scoreAnswers(guestTexts: string[], correctAnswers: string[]): number {
  const n = getSlotCount(correctAnswers);
  let score = 0;
  for (let i = 0; i < n; i++) {
    if (isAnswerCorrect(guestTexts[i] ?? "", correctAnswers[i] ?? "")) {
      score += 1;
    }
  }
  return score;
}

export type GradedSlot = {
  slot: number;
  text: string;
  result: "correct" | "wrong";
};

export function gradeGuestSlots(
  guestTexts: string[],
  correctAnswers: string[]
): { slots: GradedSlot[]; score: number; total: number } {
  const n = getSlotCount(correctAnswers);
  const slots: GradedSlot[] = [];
  let score = 0;
  for (let i = 0; i < n; i++) {
    const text = guestTexts[i] ?? "";
    const correct = isAnswerCorrect(text, correctAnswers[i] ?? "");
    if (correct) score += 1;
    slots.push({ slot: i, text, result: correct ? "correct" : "wrong" });
  }
  return { slots, score, total: n };
}
