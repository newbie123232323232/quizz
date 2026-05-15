"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveGuestId, saveOwnerSecret } from "@/lib/storage";

export default function HomePage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [guestName, setGuestName] = useState("");
  const [loading, setLoading] = useState<"create" | "join" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const join = new URLSearchParams(window.location.search).get("join");
    if (join) setRoomCode(join.toUpperCase());
  }, []);

  async function createRoom() {
    setLoading("create");
    setError(null);
    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Không tạo được phòng");
      saveOwnerSecret(data.id, data.owner_secret);
      router.push(`/room/${data.id}/owner`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setLoading(null);
    }
  }

  async function joinRoom(e: React.FormEvent) {
    e.preventDefault();
    const code = roomCode.trim().toUpperCase();
    const name = guestName.trim();
    if (!code || !name) {
      setError("Nhập mã phòng và tên");
      return;
    }
    setLoading("join");
    setError(null);
    try {
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Không vào được phòng");
      saveGuestId(code, data.guest.id);
      router.push(`/room/${code}/guest`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold text-zinc-900">Listening Quiz</h1>
      <p className="mb-8 text-zinc-600">
        Owner tạo phòng, thiết lập số câu — guest điền từ nghe được từ audio.
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <button
        type="button"
        onClick={createRoom}
        disabled={loading !== null}
        className="mb-10 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading === "create" ? "Đang tạo..." : "Tạo phòng (Owner)"}
      </button>

      <form onSubmit={joinRoom} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">Tham gia (Guest)</h2>
        <input
          type="text"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          placeholder="Mã phòng (VD: ABC123)"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2"
          maxLength={8}
        />
        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Tên của bạn"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading !== null}
          className="w-full rounded-lg border-2 border-indigo-600 py-2 font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
        >
          {loading === "join" ? "Đang vào..." : "Vào phòng"}
        </button>
      </form>
    </div>
  );
}
