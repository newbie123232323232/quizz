import { NextResponse } from "next/server";
import { getSlotCount, normalizeCorrectAnswers } from "@/lib/slots";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id: roomId } = await params;
    const body = await request.json();
    const guest_id = String(body.guest_id ?? "");
    const slot = Number(body.slot);
    const text = String(body.text ?? "");

    if (!guest_id || Number.isNaN(slot) || slot < 0) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    }

    const supabase = createAdminSupabase();

    const { data: room } = await supabase
      .from("rooms")
      .select("status, correct_answers")
      .eq("id", roomId)
      .single();

    if (!room) {
      return NextResponse.json({ error: "Phòng không tồn tại" }, { status: 404 });
    }

    if (room.status === "ended") {
      return NextResponse.json({ error: "Quiz đã kết thúc" }, { status: 403 });
    }

    const slotCount = getSlotCount(normalizeCorrectAnswers(room.correct_answers));
    if (slot >= slotCount) {
      return NextResponse.json({ error: "Câu không hợp lệ" }, { status: 400 });
    }

    const { data: guest } = await supabase
      .from("guests")
      .select("id")
      .eq("id", guest_id)
      .eq("room_id", roomId)
      .single();

    if (!guest) {
      return NextResponse.json({ error: "Guest không hợp lệ" }, { status: 403 });
    }

    const { data: answer, error } = await supabase
      .from("answers")
      .upsert(
        {
          guest_id,
          room_id: roomId,
          slot,
          text,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: "guest_id,slot" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ answer });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
