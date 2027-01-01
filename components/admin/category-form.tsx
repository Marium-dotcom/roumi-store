"use client";

import { startTransition, useActionState, useState } from "react";
import { submitCategory } from "@/actions/categories";
import { Checkbox, FormField, FormMessage, SelectField, SubmitButton, TextAreaField } from "@/components/ui/form-parts";
import { MAX_LEVELS, MAX_META_DESCRIPTION, MAX_META_TITLE, MAX_NAME, SITE_NAME, slugify } from "@/lib/category-rules";
import type { CategoryFormState, CategorySummary } from "@/types/category";
import { ImageField } from "./image-field";
import { SearchPreview } from "./search-preview";

const emptyFields = { name: "", parent: "", metaTitle: "", metaDescription: "", isFeatured: false, isNewlyAdded: false };

/** Adds a category, or edits the one given. Give each edited category its own key. */
export function CategoryForm({
  categories,
  editing,
  notice,
  onSaved,
  onCancel,
}: {
  categories: CategorySummary[];
  editing?: CategorySummary;
  /** Shown beside the button once a save has worked. */
  notice?: string;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [fields, setFields] = useState(
    editing
      ? {
          name: editing.name,
          parent: editing.parentId ?? "",
          metaTitle: editing.metaTitle,
          metaDescription: editing.metaDescription,
          isFeatured: editing.isFeatured,
          isNewlyAdded: editing.isNewlyAdded,
        }
      : emptyFields,
  );
  const [savedCount, setSavedCount] = useState(0);
  const [state, submit, pending] = useActionState(async (previous: CategoryFormState, formData: FormData) => {
    const next = await submitCategory(previous, formData);
    if (next.status === "success") {
      // Keep the chosen place, so several sub-categories can be added in a row.
      setFields((current) => ({ ...emptyFields, parent: current.parent }));
      setSavedCount((count) => count + 1);
      onSaved(next.message ?? "Saved.");
    }
    return next;
  }, { status: "idle" });

  // A category can only go where it fits along with everything inside it, and never inside itself.
  const branch = editing ? categories.filter(({ path }) => path === editing.path || path.startsWith(`${editing.path}/`)) : [];
  const levelsBelow = editing ? Math.max(0, ...branch.map(({ trail }) => trail.length - editing.trail.length)) : 0;
  const places = categories.filter((place) => place.trail.length + 1 + levelsBelow <= MAX_LEVELS && !branch.includes(place));

  const parent = categories.find((category) => category.id === fields.parent);
  const path = [parent?.path, slugify(fields.name)].filter(Boolean).join("/");
  const update = (patch: Partial<typeof emptyFields>) => setFields((current) => ({ ...current, ...patch }));

  return (
    <form
      noValidate
      // Submitted by hand: React clears a form after its action, which would drop the chosen picture on an error.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[24rem_minmax(0,1fr)] xl:gap-16"
    >
      {editing && <input type="hidden" name="id" value={editing.id} />}
      <div className="flex flex-col gap-6">
        <FormField
          name="name"
          label="Name"
          autoFocus={Boolean(editing)}
          maxLength={MAX_NAME}
          error={state.errors?.name}
          value={fields.name}
          onChange={(event) => update({ name: event.target.value })}
        />
        <SelectField
          name="parent"
          label="Belongs to"
          hint="For example, Lipstick belongs to Makeup › Lips."
          error={state.errors?.parent}
          value={parent ? fields.parent : ""}
          onChange={(event) => update({ parent: event.target.value })}
        >
          <option value="">Nothing, it’s a main category</option>
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {place.trail.join(" › ")}
            </option>
          ))}
        </SelectField>
        <ImageField
          key={savedCount}
          name="image"
          label="Picture"
          error={state.errors?.image}
          submission={state}
          currentUrl={editing?.imageUrl}
        />
        <fieldset>
          <legend className="mb-2 font-medium">Highlights</legend>
          <Checkbox
            name="isFeatured"
            label="Featured"
            hint="One of the categories you want to show off."
            checked={fields.isFeatured}
            onChange={(isFeatured) => update({ isFeatured })}
          />
          <Checkbox
            name="isNewlyAdded"
            label="New category"
            hint="Marks it as just added."
            checked={fields.isNewlyAdded}
            onChange={(isNewlyAdded) => update({ isNewlyAdded })}
          />
        </fieldset>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div>
          <h3 className="font-serif text-3xl">Search engines</h3>
          <p className="mt-1 text-secondary-ink">How this category introduces itself on Google.</p>
        </div>
        <FormField
          name="metaTitle"
          label="Meta title"
          required={false}
          maxLength={MAX_META_TITLE}
          placeholder={fields.name}
          hint={`${fields.metaTitle.length} characters. Around 45 fits best, as “| ${SITE_NAME}” is added for you. Leave empty to use the name.`}
          error={state.errors?.metaTitle}
          value={fields.metaTitle}
          onChange={(event) => update({ metaTitle: event.target.value })}
        />
        <TextAreaField
          name="metaDescription"
          label="Meta description"
          rows={3}
          maxLength={MAX_META_DESCRIPTION}
          hint={`${fields.metaDescription.length} characters. Between 120 and 155 fits best.`}
          error={state.errors?.metaDescription}
          value={fields.metaDescription}
          onChange={(event) => update({ metaDescription: event.target.value })}
        />
        <SearchPreview
          name={fields.name}
          path={path}
          metaTitle={fields.metaTitle}
          metaDescription={fields.metaDescription}
        />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <SubmitButton pending={pending}>{pending ? "Saving…" : editing ? "Save changes" : "Save category"}</SubmitButton>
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
