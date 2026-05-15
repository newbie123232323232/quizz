export type RoomStatus = "lobby" | "playing" | "ended";

export type Room = {
  id: string;
  status: RoomStatus;
  correct_answers: string[];
  audio_url: string;
  play_token: number;
};

export type Guest = {
  id: string;
  room_id: string;
  display_name: string;
};

export type Answer = {
  guest_id: string;
  room_id: string;
  slot: number;
  text: string;
  submitted_at: string;
};

export type SlotResult = "pending" | "correct" | "wrong";
