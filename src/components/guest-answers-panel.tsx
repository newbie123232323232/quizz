"use client";

import { answersForGuest } from "@/lib/guest-answers";
import { isAnswerCorrect } from "@/lib/quiz";
import { getSlotCount } from "@/lib/slots";
import type { Answer, Guest, Room, SlotResult } from "@/lib/types";

type Props = {
  guest: Guest;
  answers: Answer[];
  room: Room;
  showResults: boolean;
};

function slotResult(
  showResults: boolean,
  guestText: string,
  correctText: string
): SlotResult {
  if (!showResults) return "pending";
  return isAnswerCorrect(guestText, correctText) ? "correct" : "wrong";
}

export function GuestAnswersPanel({ guest, answers, room, showResults }: Props) {
  const slotCount = getSlotCount(room.correct_answers);
  const texts = answersForGuest(answers, guest.id, slotCount);
  const score = showResults
    ? texts.filter((t, i) => isAnswerCorrect(t, room.correct_answers[i] ?? "")).length
    : null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-zinc-900">{guest.display_name}</h3>
        {showResults && score !== null && (
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-800">
            {score}/{slotCount}
          </span>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {texts.map((text, i) => {
          const result = slotResult(showResults, text, room.correct_answers[i] ?? "");
          const box =
            result === "correct"
              ? "border-green-500 bg-green-50 text-green-900"
              : result === "wrong"
                ? "border-red-500 bg-red-50 text-red-900"
                : "border-zinc-200 bg-zinc-50 text-zinc-800";

          return (
            <div key={i} className={`rounded-lg border-2 p-2 text-sm ${box}`}>
              <p className="mb-1 text-xs font-medium text-zinc-500">Câu {i + 1}</p>
              <p className="min-h-[1.25rem] break-words">{text || "—"}</p>
              {showResults && (
                <p className="mt-1 text-xs font-semibold">
                  {result === "correct" ? "Đúng" : "Sai"}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
