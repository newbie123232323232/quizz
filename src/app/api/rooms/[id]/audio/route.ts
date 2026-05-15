import { NextResponse } from "next/server";
import {
  buildStoragePath,
  DEFAULT_AUDIO_URL,
  deleteRoomAudioFile,
  getPublicAudioUrl,
  isAllowedAudioFile,
  QUIZ_AUDIO_BUCKET,
} from "@/lib/quiz-audio-storage";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id: roomId } = await params;
    const formData = await request.formData();
    const ownerSecret = String(formData.get("owner_secret") ?? "");
    const file = formData.get("file");

    if (!ownerSecret) {
      return NextResponse.json({ error: "Thiếu owner_secret" }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu file audio" }, { status: 400 });
    }

    const invalid = isAllowedAudioFile(file);
    if (invalid) {
      return NextResponse.json({ error: invalid }, { status: 400 });
    }

    const supabase = createAdminSupabase();

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, owner_secret, status, audio_storage_path")
      .eq("id", roomId)
      .single();

    if (roomError || !room) {
      return NextResponse.json({ error: "Phòng không tồn tại" }, { status: 404 });
    }
    if (room.owner_secret !== ownerSecret) {
      return NextResponse.json({ error: "Không có quyền owner" }, { status: 403 });
    }
    if (room.status === "ended") {
      return NextResponse.json({ error: "Quiz đã kết thúc" }, { status: 400 });
    }

    const storagePath = buildStoragePath(roomId, file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(QUIZ_AUDIO_BUCKET)
      .upload(storagePath, bytes, {
        contentType: file.type || "audio/mpeg",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const audio_url = getPublicAudioUrl(supabase, storagePath);

    const { error: updateError } = await supabase
      .from("rooms")
      .update({ audio_url, audio_storage_path: storagePath })
      .eq("id", roomId);

    if (updateError) {
      await supabase.storage.from(QUIZ_AUDIO_BUCKET).remove([storagePath]);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (room.audio_storage_path && room.audio_storage_path !== storagePath) {
      await deleteRoomAudioFile(supabase, room.audio_storage_path);
    }

    return NextResponse.json({ ok: true, audio_url, storage_path: storagePath });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
