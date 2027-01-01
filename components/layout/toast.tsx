"use client";

import { useEffect } from "react";
import { Bow } from "@/components/brand/decor";
import { clearToast, useStore } from "@/lib/store";

export function Toast() {
  const toast = useStore((state) => state.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(clearToast, 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-8">
      {toast && (
        <p
          key={toast.id}
          className="flex animate-toast items-center gap-3 rounded-full bg-ink py-3.5 pl-5 pr-6 text-sm font-medium text-white shadow-bloom"
        >
          <Bow className="w-5 shrink-0 text-primary" />
          {toast.message}
        </p>
      )}
    </div>
  );
}
