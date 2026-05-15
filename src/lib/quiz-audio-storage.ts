import type { SupabaseClient } from "@supabase/supabase-js";

export const QUIZ_AUDIO_BUCKET = "quiz-audio";
export const DEFAULT_AUDIO_URL = "/audio/sample.mp3";
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
export const MAX_AUDIO_MB = MAX_AUDIO_BYTES / 1024 / 1024;
export const ALLOWED_AUDIO_EXTENSIONS = ["mp3", "m4a", "wav", "ogg", "webm"] as const;

const ALLOWED_EXT = new Set(["mp3", "mpeg", "m4a", "wav", "ogg", "webm"]);

export function buildStoragePath(roomId: string, originalName: string): string {
  const ext = originalName.split(".").pop()?.toLowerCase() ?? "mp3";
  const safeExt = ALLOWED_EXT.has(ext) ? ext : "mp3";
  return `${roomId}/${Date.now()}.${safeExt}`;
}

export function isAllowedAudioFile(file: File): string | null {
  if (file.size > MAX_AUDIO_BYTES) {
    return `File quá lớn (tối đa ${MAX_AUDIO_BYTES / 1024 / 1024} MB)`;
  }
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && ALLOWED_EXT.has(ext)) return null;
  if (file.type.startsWith("audio/")) return null;
  return "Chỉ chấp nhận file audio (mp3, m4a, wav, …)";
}

export function getPublicAudioUrl(supabase: SupabaseClient, storagePath: string): string {
  const { data } = supabase.storage.from(QUIZ_AUDIO_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function deleteRoomAudioFile(
  supabase: SupabaseClient,
  storagePath: string | null | undefined
): Promise<void> {
  if (!storagePath?.trim()) return;
  const { error } = await supabase.storage.from(QUIZ_AUDIO_BUCKET).remove([storagePath]);
  if (error) {
    console.warn("[quiz] delete audio:", error.message);
  }
}

export function isUploadedAudioUrl(audioUrl: string): boolean {
  return audioUrl.startsWith("http://") || audioUrl.startsWith("https://");
}
