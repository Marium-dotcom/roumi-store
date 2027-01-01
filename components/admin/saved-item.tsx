"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";

const iconButton = "grid size-11 place-items-center rounded-full text-deep transition-colors hover:bg-soft";

/** A saved category or product, with its edit and delete buttons. */
export function SavedItem({
  name,
  imageUrl,
  badges,
  onEdit,
  remove,
  onDeleted,
  children,
}: {
  name: string;
  imageUrl: string;
  badges: string[];
  onEdit: () => void;
  /** Deletes it, and returns an explanation when that isn't possible. */
  remove: () => Promise<string | null>;
  onDeleted: () => void;
  /** The name and details beside the picture. */
  children: React.ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  const [deleting, startDeleting] = useTransition();

  function confirmDelete() {
    startDeleting(async () => {
      const reason = await remove();
      if (reason) {
        setProblem(reason);
        setConfirming(false);
      } else {
        onDeleted();
      }
    });
  }

  return (
    <div className="min-w-0 flex-1 rounded-3xl border border-line p-3">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-blush">
          <Image src={imageUrl} alt="" fill sizes="56px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          {children}
          {badges.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold">
              {badges.map((badge) => (
                <span key={badge} className={`rounded-full px-2.5 py-0.5 ${badge === "New" ? "bg-soft text-deep" : "bg-deep text-white"}`}>
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0">
          <button type="button" aria-label={`Edit ${name}`} onClick={onEdit} className={iconButton}>
            <Pencil aria-hidden="true" className="size-4.5" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            aria-label={`Delete ${name}`}
            onClick={() => {
              setProblem("");
              setConfirming(true);
            }}
            className={iconButton}
          >
            <Trash2 aria-hidden="true" className="size-4.5" strokeWidth={1.7} />
          </button>
        </div>
      </div>
      {confirming && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-blush px-4 py-3">
          <p className="mr-auto min-w-0 break-words text-sm">Delete {name}? This can’t be undone.</p>
          <button
            type="button"
            autoFocus
            disabled={deleting}
            onClick={() => setConfirming(false)}
            className="min-h-11 px-2 text-sm font-semibold text-deep underline underline-offset-4"
          >
            Keep it
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={confirmDelete}
            className="min-h-11 rounded-full bg-deep px-5 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      )}
      {problem && (
        <p role="alert" className="mt-3 px-1 text-sm font-medium text-deep">
          {problem}
        </p>
      )}
    </div>
  );
}
