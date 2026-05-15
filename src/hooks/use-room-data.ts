"use client";

import { useCallback, useEffect, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { normalizeCorrectAnswers } from "@/lib/slots";
import type { Answer, Guest, Room } from "@/lib/types";

export { answersForGuest } from "@/lib/guest-answers";

function parseRoom(row: Record<string, unknown>): Room {
  const correct_answers = normalizeCorrectAnswers(row.correct_answers);

  return {
    id: String(row.id),
    status: row.status as Room["status"],
    correct_answers,
    audio_url: String(row.audio_url ?? "/audio/sample.mp3"),
    play_token: Number(row.play_token ?? 0),
  };
}

export function useRoomData(roomId: string) {
  const [room, setRoom] = useState<Room | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const supabase = createBrowserSupabase();

      const [roomRes, guestsRes, answersRes] = await Promise.all([
        supabase.from("rooms").select("id, status, correct_answers, audio_url, play_token").eq("id", roomId).single(),
        supabase.from("guests").select("id, room_id, display_name").eq("room_id", roomId).order("created_at"),
        supabase.from("answers").select("guest_id, room_id, slot, text, submitted_at").eq("room_id", roomId),
      ]);

      if (roomRes.error) throw new Error(roomRes.error.message);
      setRoom(parseRoom(roomRes.data as Record<string, unknown>));
      setGuests((guestsRes.data ?? []) as Guest[]);
      setAnswers((answersRes.data ?? []) as Answer[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const supabase = createBrowserSupabase();

    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
        (payload) => {
          if (payload.new) setRoom(parseRoom(payload.new as Record<string, unknown>));
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "guests", filter: `room_id=eq.${roomId}` },
        (payload) => {
          setGuests((prev) => [...prev, payload.new as Guest]);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "answers", filter: `room_id=eq.${roomId}` },
        (payload) => {
          const row = (payload.new ?? payload.old) as Answer | undefined;
          if (!row) return;
          setAnswers((prev) => {
            const rest = prev.filter((a) => !(a.guest_id === row.guest_id && a.slot === row.slot));
            if (payload.eventType === "DELETE") return rest;
            return [...rest, payload.new as Answer];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  return { room, guests, answers, loading, error, reload: load };
}
