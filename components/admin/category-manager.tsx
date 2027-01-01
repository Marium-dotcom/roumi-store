"use client";

import { useRef, useState } from "react";
import type { CategorySummary } from "@/types/category";
import { CategoryForm } from "./category-form";
import { CategoryList } from "./category-list";

/** The form with the saved categories underneath. Editing one loads it into the form. */
export function CategoryManager({ categories }: { categories: CategorySummary[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const [deleted, setDeleted] = useState("");
  const listHeading = useRef<HTMLHeadingElement>(null);
  const editing = categories.find((category) => category.id === editingId);

  return (
    <>
      <section aria-labelledby="category-form">
        <h2 id="category-form" className="mb-8 break-words font-serif text-4xl">
          {editing ? `Edit ${editing.name}` : "Add a category"}
        </h2>
        <CategoryForm
          key={editing?.id ?? "new"}
          categories={categories}
          editing={editing}
          notice={saved}
          onSaved={(message) => {
            setSaved(message);
            setEditingId(null);
          }}
          onCancel={() => setEditingId(null)}
        />
      </section>
      <section aria-labelledby="saved-categories" className="mt-16 border-t border-line pt-10">
        <h2 id="saved-categories" ref={listHeading} tabIndex={-1} className="font-serif text-4xl outline-none">
          Your categories
        </h2>
        <p role="status" className="mb-6 mt-2 min-h-6 font-medium text-deep">
          {deleted}
        </p>
        <CategoryList
          categories={categories}
          onEdit={(id) => {
            setSaved("");
            setEditingId(id);
          }}
          onDeleted={(category) => {
            setDeleted(`${category.name} is deleted.`);
            if (category.id === editingId) setEditingId(null);
            // The button that had focus is gone with its row.
            listHeading.current?.focus();
          }}
        />
      </section>
    </>
  );
}
