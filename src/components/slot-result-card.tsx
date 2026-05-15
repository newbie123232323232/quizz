import type { SlotResult } from "@/lib/types";

type Props = {
  index: number;
  text: string;
  result: SlotResult;
};

export function SlotResultCard({ index, text, result }: Props) {
  const isCorrect = result === "correct";
  const border = isCorrect
    ? "border-green-500 bg-green-50"
    : "border-red-500 bg-red-50";
  const label = isCorrect ? "Đúng" : "Sai";
  const labelColor = isCorrect ? "text-green-600" : "text-red-600";

  return (
    <div className={`rounded-xl border-2 p-4 ${border}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-700">Câu {index + 1}</span>
        <span className={`text-sm font-bold ${labelColor}`}>{label}</span>
      </div>
      <p className="break-words text-zinc-900">{text.trim() || "—"}</p>
    </div>
  );
}
