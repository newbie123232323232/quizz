"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ExitToHomeLink, QuizEndedBanner } from "@/components/quiz-ended-banner";
import { SlotInput } from "@/components/slot-input";
import { SlotResultCard } from "@/components/slot-result-card";
import { answersForGuest, useRoomData } from "@/hooks/use-room-data";
import { useQuizAudio } from "@/hooks/use-quiz-audio";
import type { GradedSlot } from "@/lib/quiz";
import { getSlotCount } from "@/lib/slots";
import { getGuestId } from "@/lib/storage";

export default function GuestClient() {
  const params = useParams();
  const roomId = String(params.id ?? "").toUpperCase();
  const guestId = getGuestId(roomId);

  const { room, answers, loading, error } = useRoomData(roomId);
  const [drafts, setDrafts] = useState<string[]>([]);
  const [submittingSlot, setSubmittingSlot] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [graded, setGraded] = useState<{
    score: number;
    total: number;
    slots: GradedSlot[];
  } | null>(null);
  const [gradingLoading, setGradingLoading] = useState(false);

  const locked = room?.status === "ended";

  useQuizAudio(room?.audio_url ?? "/audio/sample.mp3", room?.play_token ?? 0);

  const slotCount = room ? getSlotCount(room.correct_answers) : 0;

  useEffect(() => {
    if (!guestId || !room) return;
    const count = getSlotCount(room.correct_answers);
    const saved = answersForGuest(answers, guestId, count);
    setDrafts((prev) =>
      Array.from({ length: count }, (_, i) => saved[i] ?? prev[i] ?? "")
    );
  }, [answers, guestId, room?.correct_answers, room]);

  const loadResults = useCallback(async () => {
    if (!guestId || !locked) return;
    setGradingLoading(true);
    try {
      const res = await fetch(
        `/api/rooms/${roomId}/results?guest_id=${encodeURIComponent(guestId)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Không tải được kết quả");
      setGraded({ score: data.score, total: data.total, slots: data.slots });
      setDrafts(data.slots.map((s: GradedSlot) => s.text));
      setActionError(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi tải kết quả");
    } finally {
      setGradingLoading(false);
    }
  }, [guestId, locked, roomId]);

  useEffect(() => {
    if (locked) void loadResults();
    else setGraded(null);
  }, [locked, loadResults]);

  const submitSlot = useCallback(
    async (slot: number) => {
      if (!guestId || locked) return;
      setSubmittingSlot(slot);
      setActionError(null);
      try {
        const res = await fetch(`/api/rooms/${roomId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guest_id: guestId, slot, text: drafts[slot] }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Submit thất bại");
      } catch (e) {
        setActionError(e instanceof Error ? e.message : "Lỗi");
      } finally {
        setSubmittingSlot(null);
      }
    },
    [guestId, locked, roomId, drafts]
  );

  if (!guestId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <p className="text-zinc-600">Chưa tham gia phòng này. Quay về trang chủ để vào lại.</p>
        <a href="/" className="mt-4 inline-block text-indigo-600 underline">
          Trang chủ
        </a>
      </div>
    );
  }

  if (loading) {
    return <p className="p-8 text-center text-zinc-500">Đang tải...</p>;
  }

  if (error || !room) {
    return <p className="p-8 text-center text-red-600">{error ?? "Không tìm thấy phòng"}</p>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <header className="mb-6">
        <p className="text-sm text-zinc-500">Phòng {roomId}</p>
        <h1 className="text-2xl font-bold text-zinc-900">Guest</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Trạng thái:{" "}
          <span className="font-medium">
            {room.status === "lobby" && "Chờ bắt đầu"}
            {room.status === "playing" && "Đang chơi"}
            {room.status === "ended" && "Đã kết thúc"}
          </span>
        </p>
        {room.status === "playing" && (
          <p className="mt-2 text-sm text-indigo-600">
            Audio đang phát — nghe và điền từ vào từng ô rồi Submit.
          </p>
        )}
        {room.status === "lobby" && slotCount > 0 && (
          <p className="mt-2 text-sm text-zinc-500">
            Số câu hiện tại: <strong>{slotCount}</strong> (owner cập nhật khi bấm Lưu đáp án)
          </p>
        )}
      </header>

      {locked && <QuizEndedBanner role="guest" roomId={roomId} />}

      {actionError && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
      )}

      {locked ? (
        <>
          {gradingLoading && (
            <p className="mb-4 text-center text-sm text-zinc-500">Đang chấm điểm...</p>
          )}
          <div className="space-y-4">
            {(graded?.slots ?? []).map((item) => (
              <SlotResultCard
                key={item.slot}
                index={item.slot}
                text={item.text}
                result={item.result}
              />
            ))}
          </div>
          {graded && (
            <div className="mt-8 rounded-xl bg-indigo-600 px-6 py-4 text-center text-white shadow-md">
              <p className="text-sm font-medium opacity-90">Điểm của bạn</p>
              <p className="text-3xl font-bold">
                {graded.score}/{graded.total}
              </p>
            </div>
          )}
          <ExitToHomeLink role="guest" roomId={roomId} className="mt-6" />
        </>
      ) : (
        <div className="space-y-4">
          {drafts.map((value, i) => (
            <SlotInput
              key={i}
              index={i}
              value={value}
              onChange={(v) => {
                setDrafts((prev) => {
                  const next = [...prev];
                  next[i] = v;
                  return next;
                });
              }}
              onSubmit={() => submitSlot(i)}
              disabled={false}
              submitting={submittingSlot === i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
