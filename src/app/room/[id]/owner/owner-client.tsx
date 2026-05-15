"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { GuestAnswersPanel } from "@/components/guest-answers-panel";
import { ExitToHomeLink, QuizEndedBanner } from "@/components/quiz-ended-banner";
import { useRoomData } from "@/hooks/use-room-data";
import { useQuizAudio } from "@/hooks/use-quiz-audio";
import {
  ALLOWED_AUDIO_EXTENSIONS,
  isUploadedAudioUrl,
  MAX_AUDIO_MB,
} from "@/lib/quiz-audio-storage";
import { MAX_SLOTS, MIN_SLOTS } from "@/lib/slots";
import { getOwnerSecret } from "@/lib/storage";

export default function OwnerClient() {
  const params = useParams();
  const roomId = String(params.id ?? "").toUpperCase();
  const { room, guests, answers, loading, error } = useRoomData(roomId);

  const [ownerSecret, setOwnerSecret] = useState<string | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState<string[]>(["", "", "", "", ""]);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  useEffect(() => {
    setOwnerSecret(getOwnerSecret(roomId));
  }, [roomId]);

  useEffect(() => {
    if (room?.correct_answers) setCorrectAnswers([...room.correct_answers]);
  }, [room?.correct_answers]);

  useQuizAudio(room?.audio_url ?? "/audio/sample.mp3", room?.play_token ?? 0);

  const ownerFetch = useCallback(
    async (body: Record<string, unknown>) => {
      if (!ownerSecret) throw new Error("Không có quyền owner — tạo phòng từ máy này hoặc mở link owner");
      const res = await fetch(`/api/rooms/${roomId}/owner`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner_secret: ownerSecret, ...body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Thao tác thất bại");
    },
    [ownerSecret, roomId]
  );

  const canEditAnswers = room?.status === "lobby";

  function addAnswerSlot() {
    if (!canEditAnswers || correctAnswers.length >= MAX_SLOTS) return;
    setCorrectAnswers([...correctAnswers, ""]);
  }

  function removeAnswerSlot(index: number) {
    if (!canEditAnswers || correctAnswers.length <= MIN_SLOTS) return;
    setCorrectAnswers(correctAnswers.filter((_, i) => i !== index));
  }

  async function saveCorrectAnswers() {
    setBusy("save");
    setActionError(null);
    try {
      await ownerFetch({ action: "set_correct_answers", correct_answers: correctAnswers });
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(null);
    }
  }

  async function startQuiz() {
    setBusy("start");
    setActionError(null);
    try {
      await ownerFetch({ action: "start" });
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(null);
    }
  }

  async function replayAudio() {
    setBusy("replay");
    setActionError(null);
    try {
      await ownerFetch({ action: "replay" });
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(null);
    }
  }

  async function uploadAudio() {
    if (!ownerSecret || !audioFile) return;
    setBusy("audio");
    setActionError(null);
    try {
      const form = new FormData();
      form.append("owner_secret", ownerSecret);
      form.append("file", audioFile);
      const res = await fetch(`/api/rooms/${roomId}/audio`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload thất bại");
      setAudioFile(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi upload");
    } finally {
      setBusy(null);
    }
  }

  async function endQuiz() {
    if (!confirm("Kết thúc quiz? Guest sẽ không sửa được nữa.")) return;
    setBusy("end");
    setActionError(null);
    try {
      await ownerFetch({ action: "end", correct_answers: correctAnswers });
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(null);
    }
  }

  function copyGuestLink() {
    const url = `${window.location.origin}/?join=${encodeURIComponent(roomId)}`;
    void navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return <p className="p-8 text-center text-zinc-500">Đang tải...</p>;
  }

  if (error || !room) {
    return <p className="p-8 text-center text-red-600">{error ?? "Không tìm thấy phòng"}</p>;
  }

  if (!ownerSecret) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <p className="text-zinc-700">
          Trình duyệt này không phải máy đã tạo phòng. Mở link owner từ máy tạo phòng, hoặc tạo phòng mới.
        </p>
        <p className="mt-2 text-sm text-zinc-500">Mã phòng: {roomId}</p>
        <a href="/" className="mt-4 inline-block text-indigo-600 underline">
          Trang chủ
        </a>
      </div>
    );
  }

  const showResults = room.status === "ended";
  const guestLink = `${window.location.origin}/`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Owner — Phòng {roomId}</p>
          <h1 className="text-2xl font-bold text-zinc-900">Bảng điều khiển</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {guests.length} guest ·{" "}
            {room.status === "lobby" && "Lobby"}
            {room.status === "playing" && "Đang phát audio"}
            {room.status === "ended" && "Đã kết thúc"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startQuiz}
            disabled={busy !== null || room.status === "ended"}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            {busy === "start" ? "..." : "Bắt đầu quiz"}
          </button>
          <button
            type="button"
            onClick={replayAudio}
            disabled={busy !== null || room.status === "ended"}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50"
          >
            {busy === "replay" ? "..." : "Replay audio"}
          </button>
          <button
            type="button"
            onClick={endQuiz}
            disabled={busy !== null || room.status === "ended"}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {busy === "end" ? "..." : "Kết thúc quiz"}
          </button>
        </div>
      </header>

      {actionError && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
      )}

      {showResults && <QuizEndedBanner role="owner" roomId={roomId} />}

      <section className="mb-8 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-semibold">Audio quiz</h2>
        <p className="mb-3 text-sm text-zinc-600">
          {isUploadedAudioUrl(room.audio_url)
            ? "Đang dùng file bạn upload. File sẽ tự xóa khỏi Supabase khi kết thúc quiz."
            : "Chưa upload — đang dùng audio mặc định (public/audio/sample.mp3)."}
        </p>

        <div className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50/80 px-3 py-3 text-sm text-zinc-800">
          <p className="font-semibold text-indigo-900">Điều kiện file audio</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-700">
            <li>
              <strong>Định dạng:</strong> {ALLOWED_AUDIO_EXTENSIONS.join(", ")} (chỉ file nghe, không phải video)
            </li>
            <li>
              <strong>Dung lượng:</strong> tối đa {MAX_AUDIO_MB} MB
            </li>
            <li>
              <strong>Thời điểm:</strong> upload trước khi kết thúc quiz (lobby hoặc đang chơi)
            </li>
            <li>
              <strong>Phát cho guest:</strong> khi bạn bấm &quot;Bắt đầu quiz&quot; hoặc &quot;Replay audio&quot;
            </li>
            <li>
              <strong>Sau khi kết thúc quiz:</strong> file trên Supabase tự xóa để tiết kiệm bộ nhớ
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <input
            type="file"
            accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/wav,audio/ogg,audio/webm,.mp3,.m4a,.wav"
            disabled={room.status === "ended" || busy !== null}
            onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
            className="block max-w-full text-sm text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700"
          />
          <button
            type="button"
            onClick={uploadAudio}
            disabled={!audioFile || room.status === "ended" || busy !== null}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy === "audio" ? "Đang tải lên..." : "Upload audio"}
          </button>
        </div>
        {audioFile && (
          <p className="mt-2 text-sm text-indigo-700">
            Đã chọn: <strong>{audioFile.name}</strong> ({(audioFile.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </section>

      <section className="mb-8 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-semibold">Mời guest</h2>
        <p className="mb-2 text-sm text-zinc-600">
          Chia mã phòng <strong className="text-indigo-700">{roomId}</strong> — guest vào trang chủ nhập mã + tên.
        </p>
        <button
          type="button"
          onClick={copyGuestLink}
          className="text-sm text-indigo-600 underline"
        >
          {copied ? "Đã copy link trang chủ" : "Copy link trang chủ"}
        </button>
        <p className="mt-1 text-xs text-zinc-400">{guestLink}</p>
      </section>

      <section className="mb-8 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
        <h2 className="mb-2 font-semibold text-zinc-900">Đáp án đúng &amp; số câu</h2>
        <p className="mb-3 text-sm text-zinc-600">
          Thêm/bớt câu bằng <strong>+</strong> / <strong>−</strong>, nhập đáp án, rồi bấm{" "}
          <strong>Lưu đáp án</strong> — guest nhận đúng số ô (realtime). Chỉ chỉnh khi quiz{" "}
          <strong>chưa bắt đầu</strong>.
        </p>
        <p className="mb-3 text-sm font-medium text-indigo-800">
          Hiện có {correctAnswers.length} câu
          {!canEditAnswers && " (đã khóa)"}
        </p>
        <div className="space-y-2">
          {correctAnswers.map((a, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-sm font-medium text-zinc-500">#{i + 1}</span>
              <input
                type="text"
                value={a}
                onChange={(e) => {
                  const next = [...correctAnswers];
                  next[i] = e.target.value;
                  setCorrectAnswers(next);
                }}
                disabled={!canEditAnswers}
                placeholder={`Đáp án câu ${i + 1}`}
                className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm disabled:bg-zinc-100"
              />
              {canEditAnswers && correctAnswers.length > MIN_SLOTS && (
                <button
                  type="button"
                  onClick={() => removeAnswerSlot(i)}
                  disabled={busy !== null}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-lg font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  aria-label={`Xóa câu ${i + 1}`}
                >
                  −
                </button>
              )}
            </div>
          ))}
        </div>
        {canEditAnswers && correctAnswers.length < MAX_SLOTS && (
          <button
            type="button"
            onClick={addAnswerSlot}
            disabled={busy !== null}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-indigo-300 bg-white py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
          >
            + Thêm câu
          </button>
        )}
        <button
          type="button"
          onClick={saveCorrectAnswers}
          disabled={busy !== null || !canEditAnswers}
          className="mt-3 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy === "save" ? "Đang lưu..." : "Lưu đáp án (cập nhật guest)"}
        </button>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          {showResults ? "Kết quả guest" : `Guest (${guests.length})`}
        </h2>
        {guests.length === 0 ? (
          <p className="text-zinc-500">Chưa có guest nào.</p>
        ) : (
          <div className="space-y-4">
            {guests.map((g) => (
              <GuestAnswersPanel
                key={g.id}
                guest={g}
                answers={answers}
                room={room}
                showResults={showResults}
              />
            ))}
          </div>
        )}
        {showResults && <ExitToHomeLink role="owner" roomId={roomId} className="mt-8" />}
      </section>
    </div>
  );
}
