"use client";

import type { SlotResult } from "@/lib/types";

type Props = {
  index: number;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  submitting?: boolean;
  result?: SlotResult;
};

export function SlotInput({
  index,
  value,
  onChange,
  onSubmit,
  disabled,
  submitting,
  result = "pending",
}: Props) {
  const border =
    result === "correct"
      ? "border-green-500 bg-green-50"
      : result === "wrong"
        ? "border-red-500 bg-red-50"
        : "border-zinc-300 bg-white";

  const hint =
    result === "correct" ? "Đúng" : result === "wrong" ? "Sai" : null;

  return (
    <div className={`rounded-xl border-2 p-4 ${border}`}>
      <label className="mb-2 block text-sm font-medium text-zinc-700">
        Câu {index + 1}
        {hint && (
          <span
            className={`ml-2 font-semibold ${result === "correct" ? "text-green-600" : "text-red-600"}`}
          >
            — {hint}
          </span>
        )}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Nghe và điền từ..."
          className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-zinc-900 outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:bg-zinc-100"
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "..." : "Submit"}
        </button>
      </div>
    </div>
  );
}
