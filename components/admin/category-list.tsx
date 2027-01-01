"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { CornerDownRight, Pencil, Trash2 } from "lucide-react";
import { removeCategory } from "@/actions/categories";
import type { CategorySummary } from "@/types/category";

const indents = ["", "ml-4 sm:ml-12", "ml-8 sm:ml-24"];

interface RowActions {
  onEdit: (id: string) => void;
  onDeleted: (category: CategorySummary) => void;
}

/** Expects each category to be followed by the ones inside it, as getCategories() returns them. */
export function CategoryList({ categories, ...actions }: { categories: CategorySummary[] } & RowActions) {
  if (!categories.length) {
    return <p className="text-secondary-ink">Nothing saved yet. Your first category will show up here.</p>;
  }
  return (
    <ul className="flex max-w-4xl flex-col gap-3">
      {categories.map((category) => (
        <CategoryRow key={category.id} category={category} {...actions} />
      ))}
    </ul>
  );
}

function CategoryRow({ category, onEdit, onDeleted }: { category: CategorySummary } & RowActions) {
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");
  const [deleting, startDeleting] = useTransition();
  const level = category.trail.length - 1;
  const iconButton = "grid size-11 place-items-center rounded-full text-deep transition-colors hover:bg-soft";

  function remove() {
    startDeleting(async () => {
      const reason = await removeCategory(category.id);
      if (reason) {
        setProblem(reason);
        setConfirming(false);
      } else {
        onDeleted(category);
      }
    });
  }

  return (
    <li className={`flex items-center gap-3 ${indents[level]}`}>
      {level > 0 && (
        <CornerDownRight aria-hidden="true" className="size-5 shrink-0 text-primary max-sm:hidden" strokeWidth={1.5} />
      )}
      <div className="min-w-0 flex-1 rounded-3xl border border-line p-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-blush">
            <Image src={category.imageUrl} alt="" fill sizes="56px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-medium">
              {level > 0 && <span className="sr-only">{category.trail.slice(0, -1).join(", ")}: </span>}
              {category.name}
            </h3>
            <p className="truncate text-sm text-secondary-ink">/{category.path}</p>
            {(category.isFeatured || category.isNewlyAdded) && (
              <div className="mt-1.5 flex gap-1.5 text-xs font-semibold">
                {category.isFeatured && <span className="rounded-full bg-deep px-2.5 py-0.5 text-white">Featured</span>}
                {category.isNewlyAdded && <span className="rounded-full bg-soft px-2.5 py-0.5 text-deep">New</span>}
              </div>
            )}
          </div>
          <div className="flex shrink-0">
            <button type="button" aria-label={`Edit ${category.name}`} onClick={() => onEdit(category.id)} className={iconButton}>
              <Pencil aria-hidden="true" className="size-4.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${category.name}`}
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
            <p className="mr-auto min-w-0 break-words text-sm">Delete {category.name}? This can’t be undone.</p>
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
              onClick={remove}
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
    </li>
  );
}
