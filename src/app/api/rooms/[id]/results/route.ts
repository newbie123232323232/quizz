import { NextResponse } from "next/server";
import { answersForGuest } from "@/lib/guest-answers";
import { gradeGuestSlots } from "@/lib/quiz";
import { getSlotCount, normalizeCorrectAnswers } from "@/lib/slots";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  try {
    const { id: roomId } = await params;
    const guestId = new URL(request.url).searchParams.get("guest_id")?.trim();

    if (!guestId) {
      return NextResponse.json({ error: "Thiếu guest_id" }, { status: 400 });
    }

    const supabase = createAdminSupabase();

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, status, correct_answers")
      .eq("id", roomId)
      .single();

    if (roomError || !room) {
      return NextResponse.json({ error: "Phòng không tồn tại" }, { status: 404 });
    }

    if (room.status !== "ended") {
      return NextResponse.json({ error: "Quiz chưa kết thúc", ended: false }, { status: 403 });
    }

    const { data: guest } = await supabase
      .from("guests")
      .select("id")
      .eq("id", guestId)
      .eq("room_id", roomId)
      .single();

    if (!guest) {
      return NextResponse.json({ error: "Guest không hợp lệ" }, { status: 403 });
    }

    const { data: answerRows } = await supabase
      .from("answers")
      .select("guest_id, room_id, slot, text, submitted_at")
      .eq("room_id", roomId)
      .eq("guest_id", guestId);

    const correct_answers = normalizeCorrectAnswers(room.correct_answers);
    const slotCount = getSlotCount(correct_answers);
    const guestTexts = answersForGuest(answerRows ?? [], guestId, slotCount);
    const { slots, score, total } = gradeGuestSlots(guestTexts, correct_answers);

    return NextResponse.json({ ended: true, score, total, slots });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
