import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id: roomId } = await params;
    const body = await request.json();
    const display_name = String(body.display_name ?? "").trim();

    if (!display_name) {
      return NextResponse.json({ error: "Tên không được để trống" }, { status: 400 });
    }

    const supabase = createAdminSupabase();

    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, status")
      .eq("id", roomId)
      .single();

    if (roomError || !room) {
      return NextResponse.json({ error: "Phòng không tồn tại" }, { status: 404 });
    }

    if (room.status === "ended") {
      return NextResponse.json({ error: "Quiz đã kết thúc" }, { status: 400 });
    }

    const { data: guest, error: guestError } = await supabase
      .from("guests")
      .insert({ room_id: roomId, display_name })
      .select("id, room_id, display_name")
      .single();

    if (guestError || !guest) {
      return NextResponse.json({ error: guestError?.message ?? "Không thể tham gia" }, { status: 500 });
    }

    return NextResponse.json({ guest });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
