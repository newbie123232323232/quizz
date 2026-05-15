"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
/** Trang chỉ chạy trên client — tránh hydration mismatch do extension (bis_skin_checked). */
export function loadClientPage<P extends object>(
  loader: () => Promise<{ default: ComponentType<P> }>
) {
  return dynamic(loader, {
    ssr: false,
    loading: () => null,
  });
}
