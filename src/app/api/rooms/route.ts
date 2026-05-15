import { NextResponse } from "next/server";
import { createRoomId, createOwnerSecret } from "@/lib/room-id";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST() {
  try {
    const supabase = createAdminSupabase();
    const id = createRoomId();
    const owner_secret = createOwnerSecret();

    const { error } = await supabase.from("rooms").insert({
      id,
      owner_secret,
      status: "lobby",
      correct_answers: ["", "", "", "", ""],
      audio_url: "/audio/sample.mp3",
      play_token: 0,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ id, owner_secret });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
