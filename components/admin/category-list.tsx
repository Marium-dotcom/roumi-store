"use client";

import { CornerDownRight } from "lucide-react";
import { removeCategory } from "@/actions/categories";
import type { CategorySummary } from "@/types/category";
import { SavedItem } from "./saved-item";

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
  const level = category.trail.length - 1;
  return (
    <li className={`flex items-center gap-3 ${indents[level]}`}>
      {level > 0 && (
        <CornerDownRight aria-hidden="true" className="size-5 shrink-0 text-primary max-sm:hidden" strokeWidth={1.5} />
      )}
      <SavedItem
        name={category.name}
        imageUrl={category.imageUrl}
        badges={[category.isFeatured && "Featured", category.isNewlyAdded && "New"].filter((badge) => badge !== false)}
        onEdit={() => onEdit(category.id)}
        remove={() => removeCategory(category.id)}
        onDeleted={() => onDeleted(category)}
      >
        <h3 className="truncate font-medium">
          {level > 0 && <span className="sr-only">{category.trail.slice(0, -1).join(", ")}: </span>}
          {category.name}
        </h3>
        <p className="truncate text-sm text-secondary-ink">/{category.path}</p>
      </SavedItem>
    </li>
  );
}
