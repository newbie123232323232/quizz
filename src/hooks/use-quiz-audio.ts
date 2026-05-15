"use client";

import { useEffect, useRef } from "react";

export function useQuizAudio(audioUrl: string, playToken: number) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTokenRef = useRef(0);

  useEffect(() => {
    const audio = new Audio(audioUrl);
    audio.addEventListener("error", () => {
      console.warn(`[quiz] Không tải được audio: ${audioUrl} — đặt file vào public/audio/sample.mp3`);
    });
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [audioUrl]);

  useEffect(() => {
    if (playToken <= 0 || playToken === lastTokenRef.current) return;
    lastTokenRef.current = playToken;
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      /* autoplay có thể bị chặn cho đến khi user click trang */
    });
  }, [playToken]);
}
