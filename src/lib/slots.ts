export const MIN_SLOTS = 1;
export const MAX_SLOTS = 30;
export const DEFAULT_SLOTS = 5;

export function normalizeCorrectAnswers(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return Array(DEFAULT_SLOTS).fill("");
  }
  const list = raw.slice(0, MAX_SLOTS).map((v) => String(v ?? ""));
  return list.length >= MIN_SLOTS ? list : Array(MIN_SLOTS).fill("");
}

export function getSlotCount(correctAnswers: string[]): number {
  return Math.max(MIN_SLOTS, normalizeCorrectAnswers(correctAnswers).length);
}

export function normalizeCorrectAnswersInput(answers: string[]): string[] {
  const list = (answers ?? []).slice(0, MAX_SLOTS).map((v) => String(v ?? ""));
  if (list.length < MIN_SLOTS) return Array(MIN_SLOTS).fill("");
  return list;
}
