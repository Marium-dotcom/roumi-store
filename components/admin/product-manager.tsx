"use client";

import { useRef, useState } from "react";
import type { CategorySummary } from "@/types/category";
import type { ProductSummary } from "@/types/product";
import { ProductForm } from "./product-form";
import { ProductList } from "./product-list";

/** The form with the saved products underneath. Editing one loads it into the form. */
export function ProductManager({ categories, products }: { categories: CategorySummary[]; products: ProductSummary[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const [deleted, setDeleted] = useState("");
  const listHeading = useRef<HTMLHeadingElement>(null);
  const editing = products.find((product) => product.id === editingId);

  return (
    <>
      <section aria-labelledby="product-form">
        <h2 id="product-form" className="mb-8 break-words font-serif text-4xl">
          {editing ? `Edit ${editing.name}` : "Add a product"}
        </h2>
        <ProductForm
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
      <section aria-labelledby="saved-products" className="mt-16 border-t border-line pt-10">
        <h2 id="saved-products" ref={listHeading} tabIndex={-1} className="font-serif text-4xl outline-none">
          Your products
        </h2>
        <p role="status" className="mb-6 mt-2 min-h-6 font-medium text-deep">
          {deleted}
        </p>
        <ProductList
          categories={categories}
          products={products}
          onEdit={(id) => {
            setSaved("");
            setEditingId(id);
          }}
          onDeleted={(product) => {
            setDeleted(`${product.name} is deleted.`);
            if (product.id === editingId) setEditingId(null);
            // The button that had focus is gone with its row.
            listHeading.current?.focus();
          }}
        />
      </section>
    </>
  );
}
