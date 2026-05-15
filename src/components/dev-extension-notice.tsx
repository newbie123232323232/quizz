"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "quizz:dismiss-ext-hint";

export function DevExtensionNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    setShow(true);
  }, []);

  if (!show) return null;

  return (
    <div
      role="note"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-lg sm:left-auto"
    >
      <p className="font-medium">Overlay đỏ hydration?</p>
      <p className="mt-1 text-amber-900/90">
        Thường do extension trình duyệt (<code className="text-xs">bis_skin_checked</code>), không phải lỗi quiz.
        Thử cửa sổ ẩn danh hoặc <code className="text-xs">npm run dev:prod</code>. App vẫn dùng được.
      </p>
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(STORAGE_KEY, "1");
          setShow(false);
        }}
        className="mt-2 rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-900"
      >
        Đã hiểu
      </button>
    </div>
  );
}
