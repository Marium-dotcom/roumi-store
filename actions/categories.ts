"use server";

import { updateTag } from "next/cache";
import { deleteCategory, saveCategory, type SaveCategoryResult } from "@/lib/categories";
import { CATEGORIES_TAG, MAX_META_DESCRIPTION, MAX_META_TITLE, MAX_NAME, slugify } from "@/lib/category-rules";
import { isRecordId, readImage, readText } from "@/lib/form-data";
import { IMAGE_HELP, MAX_IMAGE_BYTES } from "@/lib/image-rules";
import { requireAdmin } from "@/lib/session";
import type { CategoryFormState } from "@/types/category";

/** Addresses already used by other pages. Only main categories can clash with them. */
const RESERVED_SLUGS = new Set(["account", "checkout", "dashboard", "login", "order", "register", "shop", "wishlist"]);

const problems: Record<Exclude<SaveCategoryResult, "saved">, Omit<CategoryFormState, "status">> = {
  "name-taken": { errors: { name: "You already have a category with this name in the same place." } },
  "bad-parent": { errors: { parent: "It doesn’t fit there. Choose another place." } },
  "bad-image": { errors: { image: `We can’t read that picture. Use ${IMAGE_HELP}` } },
  "not-found": { message: "This category no longer exists. Refresh the page to see the latest list." },
};

/** Creates a category, or updates an existing one when the form sends its id. */
export async function submitCategory(_previous: CategoryFormState, formData: FormData): Promise<CategoryFormState> {
  await requireAdmin();

  const id = readText(formData, "id") || null;
  const name = readText(formData, "name").trim().replace(/\s+/g, " ");
  const slug = slugify(name);
  const parentId = readText(formData, "parent") || null;
  const metaTitle = readText(formData, "metaTitle").trim();
  const metaDescription = readText(formData, "metaDescription").trim();
  const newImage = readImage(formData, "image");

  const errors: CategoryFormState["errors"] = {};
  if (!name) errors.name = "Enter a name.";
  else if (name.length > MAX_NAME) errors.name = `Use ${MAX_NAME} characters or fewer.`;
  else if (!slug) errors.name = "Use at least one letter or number.";
  else if (!parentId && RESERVED_SLUGS.has(slug)) errors.name = "The store already has a page with this name. Try another.";
  if (!newImage && !id) errors.image = "Choose a picture.";
  else if (newImage && newImage.size > MAX_IMAGE_BYTES) errors.image = `That picture is too large. Use ${IMAGE_HELP}`;
  if (metaTitle.length > MAX_META_TITLE) errors.metaTitle = `Use ${MAX_META_TITLE} characters or fewer.`;
  if (metaDescription.length > MAX_META_DESCRIPTION) errors.metaDescription = `Use ${MAX_META_DESCRIPTION} characters or fewer.`;
  if (Object.keys(errors).length) return { status: "error", errors };

  try {
    const result = await saveCategory(
      id,
      {
        name,
        slug,
        parentId,
        isFeatured: formData.get("isFeatured") === "on",
        isNewlyAdded: formData.get("isNewlyAdded") === "on",
        metaTitle,
        metaDescription,
      },
      newImage,
    );
    if (result !== "saved") return { status: "error", ...problems[result] };
  } catch (error) {
    console.error("Saving a category failed:", error);
    return { status: "error", message: "We couldn’t save the category. Please try again in a moment." };
  }

  updateTag(CATEGORIES_TAG);
  return { status: "success", message: `${name} is saved.` };
}

/** Returns an explanation when the category can't be deleted. */
export async function removeCategory(id: string): Promise<string | null> {
  await requireAdmin();
  if (!isRecordId(id)) return "This category can’t be found.";

  try {
    const result = await deleteCategory(id);
    if (result === "has-children") return "Move or delete the categories inside it first.";
    if (result === "has-products") return "Move or delete the products inside it first.";
  } catch (error) {
    console.error("Deleting a category failed:", error);
    return "We couldn’t delete it. Please try again in a moment.";
  }

  updateTag(CATEGORIES_TAG);
  return null;
}
