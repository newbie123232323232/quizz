import { NextResponse } from "next/server";
import { DEFAULT_AUDIO_URL, deleteRoomAudioFile } from "@/lib/quiz-audio-storage";
import { normalizeCorrectAnswersInput } from "@/lib/slots";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Params = { params: Promise<{ id: string }> };

type OwnerAction =
  | { action: "set_correct_answers"; owner_secret: string; correct_answers: string[] }
  | { action: "start"; owner_secret: string }
  | { action: "replay"; owner_secret: string }
  | { action: "end"; owner_secret: string; correct_answers?: string[] };

async function verifyOwner(supabase: ReturnType<typeof createAdminSupabase>, roomId: string, secret: string) {
  const { data: room, error } = await supabase
    .from("rooms")
    .select("id, owner_secret, status")
    .eq("id", roomId)
    .single();

  if (error || !room) return { ok: false as const, error: "Phòng không tồn tại", status: 404 };
  if (room.owner_secret !== secret) {
    return { ok: false as const, error: "Không có quyền owner", status: 403 };
  }
  return { ok: true as const, room };
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id: roomId } = await params;
    const body = (await request.json()) as OwnerAction;
    const supabase = createAdminSupabase();

    const verified = await verifyOwner(supabase, roomId, body.owner_secret);
    if (!verified.ok) {
      return NextResponse.json({ error: verified.error }, { status: verified.status });
    }

    if (body.action === "set_correct_answers") {
      if (verified.room.status !== "lobby") {
        return NextResponse.json(
          { error: "Chỉ chỉnh số câu / đáp án khi quiz chưa bắt đầu (lobby)" },
          { status: 400 }
        );
      }

      const answers = normalizeCorrectAnswersInput(body.correct_answers ?? []);

      const { error } = await supabase
        .from("rooms")
        .update({ correct_answers: answers })
        .eq("id", roomId);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, slot_count: answers.length });
    }

    if (body.action === "start") {
      if (verified.room.status === "ended") {
        return NextResponse.json({ error: "Quiz đã kết thúc" }, { status: 400 });
      }

      const { data: current } = await supabase
        .from("rooms")
        .select("play_token")
        .eq("id", roomId)
        .single();

      const play_token = (current?.play_token ?? 0) + 1;

      const { error } = await supabase
        .from("rooms")
        .update({ status: "playing", play_token })
        .eq("id", roomId);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, play_token });
    }

    if (body.action === "replay") {
      if (verified.room.status === "ended") {
        return NextResponse.json({ error: "Quiz đã kết thúc" }, { status: 400 });
      }

      const { data: current } = await supabase
        .from("rooms")
        .select("play_token")
        .eq("id", roomId)
        .single();

      const play_token = (current?.play_token ?? 0) + 1;

      const { error } = await supabase
        .from("rooms")
        .update({ play_token })
        .eq("id", roomId);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, play_token });
    }

    if (body.action === "end") {
      const answers = normalizeCorrectAnswersInput(body.correct_answers ?? []);

      const { data: roomRow } = await supabase
        .from("rooms")
        .select("audio_storage_path")
        .eq("id", roomId)
        .single();

      const { error } = await supabase
        .from("rooms")
        .update({
          status: "ended",
          correct_answers: answers,
          audio_url: DEFAULT_AUDIO_URL,
          audio_storage_path: null,
        })
        .eq("id", roomId);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await deleteRoomAudioFile(supabase, roomRow?.audio_storage_path);

      return NextResponse.json({ ok: true, audio_deleted: Boolean(roomRow?.audio_storage_path) });
    }

    return NextResponse.json({ error: "Action không hợp lệ" }, { status: 400 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
