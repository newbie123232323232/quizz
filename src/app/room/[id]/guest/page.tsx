"use client";

import { loadClientPage } from "@/lib/load-client-page";

const GuestClient = loadClientPage(() => import("./guest-client"));

export default function GuestPage() {
  return <GuestClient />;
}
