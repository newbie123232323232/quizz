"use client";

import { useEffect, useState } from "react";

/**
 * Chỉ render app sau khi client mount — tránh hydration mismatch
 * do extension (bis_skin_checked, Grammarly, …) sửa DOM.
 */
export function MountedOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div suppressHydrationWarning className="flex min-h-full flex-1 flex-col">
      {children}
    </div>
  );
}
