"use client";

import { loadClientPage } from "@/lib/load-client-page";

const HomeClient = loadClientPage(() => import("./home-client"));

export default function HomePage() {
  return <HomeClient />;
}
