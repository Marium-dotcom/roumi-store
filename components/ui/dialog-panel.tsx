"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { closePanel, useStore, type Panel } from "@/lib/store";

const sides = { left: "panel-left", right: "panel-right", top: "panel-top", center: "panel-center" };

/** Native modal dialog bound to the store: focus trap, Esc and inert background come from the browser. */
export function DialogPanel({
  name,
  side,
  label,
  children,
}: {
  name: Panel;
  side: keyof typeof sides;
  label: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = useStore((state) => state.panel === name);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      className={`panel outline-none ${sides[side]}`}
      onClose={() => closePanel(name)}
      onClick={(event) => {
        if (event.target === event.currentTarget) closePanel(name);
      }}
    >
      {children}
    </dialog>
  );
}

export function PanelCloseButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={() => closePanel()}
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-blush text-deep transition-colors hover:bg-soft ${className}`}
    >
      <X aria-hidden="true" className="size-5" />
    </button>
  );
}
