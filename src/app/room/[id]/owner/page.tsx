"use client";

import { loadClientPage } from "@/lib/load-client-page";

const OwnerClient = loadClientPage(() => import("./owner-client"));

export default function OwnerPage() {
  return <OwnerClient />;
}
