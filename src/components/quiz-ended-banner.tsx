"use client";

import Link from "next/link";
import { clearGuestId } from "@/lib/storage";

const btnClass =
  "flex w-full items-center justify-center rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800";

type ExitProps = {
  role: "owner" | "guest";
  roomId: string;
  className?: string;
};

export function ExitToHomeLink({ role, roomId, className = "" }: ExitProps) {
  return (
    <Link
      href="/"
      onClick={() => {
        if (role === "guest") clearGuestId(roomId);
      }}
      className={`${btnClass} ${className}`.trim()}
    >
      Về trang chủ — Tạo hoặc vào phòng mới
    </Link>
  );
}

type Props = {
  role: "owner" | "guest";
  roomId: string;
};

export function QuizEndedBanner({ role, roomId }: Props) {
  return (
    <div
      role="status"
      className="mb-6 rounded-xl border-2 border-zinc-300 bg-zinc-100 px-4 py-4"
    >
      <p className="font-semibold text-zinc-900">Quiz đã kết thúc</p>
      <p className="mt-1 text-sm text-zinc-600">
        {role === "guest"
          ? "Bạn không thể nhập, sửa hay Submit thêm. Kết quả từng câu hiển thị bên dưới."
          : "Guest đã bị khóa. Điểm và đúng/sai của từng guest hiển thị bên dưới."}
      </p>
      <ExitToHomeLink role={role} roomId={roomId} className="mt-4" />
    </div>
  );
}
