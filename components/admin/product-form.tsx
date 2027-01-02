"use client";

import { startTransition, useActionState, useState } from "react";
import { submitProduct } from "@/actions/products";
import { Checkbox, FormField, FormMessage, SelectField, SubmitButton, TextAreaField } from "@/components/ui/form-parts";
import { MAX_IMAGE_BYTES } from "@/lib/image-rules";
import { MAX_DESCRIPTION, MAX_PRODUCT_NAME, parsePrice } from "@/lib/product-rules";
import { discountPercent } from "@/lib/products";
import { imageBytes, shrinkImages } from "@/lib/shrink-images";
import type { CategorySummary } from "@/types/category";
import type { ProductFormState, ProductSummary } from "@/types/product";
import { ColorFields, type ColorDraft } from "./color-fields";
import { ImageField } from "./image-field";

const emptyFields = {
  colors: [] as ColorDraft[],
  name: "",
  category: "",
  price: "",
  originalPrice: "",
  stock: "",
  description: "",
  isBestseller: false,
  isNewlyAdded: false,
};

const toText = (value: number | null) => (value === null ? "" : String(value));

/** Adds a product, or edits the one given. Give each edited product its own key. */
export function ProductForm({
  categories,
  editing,
  notice,
  onSaved,
  onCancel,
}: {
  categories: CategorySummary[];
  editing?: ProductSummary;
  /** Shown beside the button once a save has worked. */
  notice?: string;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [fields, setFields] = useState(
    editing
      ? {
          name: editing.name,
          category: editing.categoryId,
          price: String(editing.price),
          originalPrice: toText(editing.originalPrice),
          stock: toText(editing.stock),
          description: editing.description,
          colors: editing.colors.map((color) => ({
            ...color,
            key: color.id,
            price: toText(color.price),
            originalPrice: toText(color.originalPrice),
            stock: toText(color.stock),
          })),
          isBestseller: editing.isBestseller,
          isNewlyAdded: editing.isNewlyAdded,
        }
      : emptyFields,
  );
  const [savedCount, setSavedCount] = useState(0);
  const [state, submit, pending] = useActionState(async (previous: ProductFormState, formData: FormData) => {
    const smaller = await shrinkImages(formData);
    // All the pictures travel in one request, which has the same limit as a single picture.
    if (imageBytes(smaller) > MAX_IMAGE_BYTES) {
      const message = "These pictures are too large together. Save with fewer of them, then edit the product to add the rest.";
      return { status: "error" as const, message };
    }
    const next = await submitProduct(previous, smaller);
    if (next.status === "success") {
      // Keep the category, so several products can be added to it in a row.
      setFields((current) => ({ ...emptyFields, category: current.category }));
      setSavedCount((count) => count + 1);
      onSaved(next.message ?? "Saved.");
    }
    return next;
  }, { status: "idle" });

  const update = (patch: Partial<typeof emptyFields>) => setFields((current) => ({ ...current, ...patch }));
  const hasColors = fields.colors.length > 0;
  const discount = discountPercent({ price: parsePrice(fields.price) ?? Infinity, originalPrice: parsePrice(fields.originalPrice) });

  return (
    <form
      noValidate
      // Submitted by hand: React clears a form after its action, which would drop the chosen picture on an error.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[22rem_minmax(0,42rem)]"
    >
      {editing && <input type="hidden" name="id" value={editing.id} />}
      <ImageField
        key={savedCount}
        name="image"
        label="Picture"
        shape="aspect-[4/5]"
        error={state.errors?.image}
        submission={state}
        currentUrl={editing?.imageUrl}
      />
      <div className="flex min-w-0 flex-col gap-6">
        <FormField
          name="name"
          label="Name"
          autoFocus={Boolean(editing)}
          maxLength={MAX_PRODUCT_NAME}
          error={state.errors?.name}
          value={fields.name}
          onChange={(event) => update({ name: event.target.value })}
        />
        <SelectField
          name="category"
          label="Category"
          hint="It also shows up in every category above this one."
          error={state.errors?.category}
          value={categories.some((category) => category.id === fields.category) ? fields.category : ""}
          onChange={(event) => update({ category: event.target.value })}
        >
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.trail.join(" › ")}
            </option>
          ))}
        </SelectField>
        <div className="grid gap-6 sm:grid-cols-2 md:max-lg:grid-cols-1">
          <FormField
            name="price"
            label="Price (EGP)"
            inputMode="decimal"
            autoComplete="off"
            hint={hasColors ? "For every color without its own price." : "What the customer pays."}
            error={state.errors?.price}
            value={fields.price}
            onChange={(event) => update({ price: event.target.value })}
          />
          <FormField
            name="originalPrice"
            label="Price before discount (EGP)"
            inputMode="decimal"
            autoComplete="off"
            required={false}
            hint={discount ? `Customers will see ${discount}% off.` : "Only if it’s on offer."}
            // A working discount answers the error from the last try.
            error={discount ? undefined : state.errors?.originalPrice}
            value={fields.originalPrice}
            onChange={(event) => update({ originalPrice: event.target.value })}
          />
        </div>
        {!hasColors && (
          <FormField
            name="stock"
            label="In stock"
            inputMode="numeric"
            autoComplete="off"
            hint="How many pieces you have. With colors, you fill this in for each one."
            error={state.errors?.stock}
            value={fields.stock}
            onChange={(event) => update({ stock: event.target.value })}
          />
        )}
        <TextAreaField
          name="description"
          label="Description"
          rows={4}
          maxLength={MAX_DESCRIPTION}
          hint={`${fields.description.length} of ${MAX_DESCRIPTION} characters. ${hasColors ? "For every color without its own." : "Optional."}`}
          error={state.errors?.description}
          value={fields.description}
          onChange={(event) => update({ description: event.target.value })}
        />
        <ColorFields
          colors={fields.colors}
          productName={fields.name}
          productPrice={fields.price}
          error={state.errors?.colors}
          onChange={(colors) => update({ colors })}
        />
        <fieldset>
          <legend className="mb-2 font-medium">Highlights</legend>
          <Checkbox
            name="isBestseller"
            label="Bestseller"
            hint="One of your most loved pieces."
            checked={fields.isBestseller}
            onChange={(isBestseller) => update({ isBestseller })}
          />
          <Checkbox
            name="isNewlyAdded"
            label="New arrival"
            hint="Marks it as just added."
            checked={fields.isNewlyAdded}
            onChange={(isNewlyAdded) => update({ isNewlyAdded })}
          />
        </fieldset>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <SubmitButton pending={pending}>{pending ? "Saving…" : editing ? "Save changes" : "Save product"}</SubmitButton>
          {editing && (
            <button type="button" onClick={onCancel} className="mt-2 min-h-13 px-2 font-semibold text-deep underline underline-offset-4">
              Cancel
            </button>
          )}
          <FormMessage>{pending ? null : state.status === "error" ? state.message : notice}</FormMessage>
        </div>
      </div>
    </form>
  );
}
