import "server-only";

import mongoose, { type ClientSession } from "mongoose";
import { MAX_LEVELS } from "@/lib/category-rules";
import { connectDatabase } from "@/lib/database";
import { deleteImage, uploadImage } from "@/lib/image-storage";
import { CategoryModel } from "@/models/category";
import type { CategorySummary } from "@/types/category";

// Every function that changes something expects its caller to have run requireAdmin() first.

/** Every category, with each one followed directly by the categories inside it. */
export async function getCategories(): Promise<CategorySummary[]> {
  await connectDatabase();
  return readTree();
}

/** Addresses are worked out from the tree itself, so they are right even if a stored one is out of date. */
async function readTree(session: ClientSession | null = null): Promise<CategorySummary[]> {
  const categories = await CategoryModel.find().sort({ createdAt: 1 }).session(session);
  const childrenOf = Map.groupBy(categories, (category) => category.parent?.toString() ?? null);

  const list = (parent: CategorySummary | null): CategorySummary[] =>
    (childrenOf.get(parent?.id ?? null) ?? []).flatMap((category) => {
      const summary: CategorySummary = {
        id: category.id,
        parentId: parent?.id ?? null,
        name: category.name,
        path: parent ? `${parent.path}/${category.slug}` : category.slug,
        trail: [...(parent?.trail ?? []), category.name],
        imageUrl: category.image.url,
        isFeatured: category.isFeatured,
        isNewlyAdded: category.isNewlyAdded,
        metaTitle: category.metaTitle,
        metaDescription: category.metaDescription,
      };
      return [summary, ...list(summary)];
    });

  return list(null);
}

/** Stores the current address of every category whose saved one is missing or out of date. */
async function storePaths(session: ClientSession | null = null) {
  const tree = await readTree(session);
  await CategoryModel.bulkWrite(
    tree.map(({ id, path }) => ({
      updateOne: { filter: { _id: new mongoose.Types.ObjectId(id), path: { $ne: path } }, update: { $set: { path } } },
    })),
    { session: session ?? undefined },
  );
  return tree;
}

/** Brings older records and indexes in line with the model, then returns the tree. */
async function prepareToWrite() {
  await connectDatabase();
  const tree = await storePaths();
  // Also drops indexes the model no longer has, such as the old one on slug alone.
  await CategoryModel.syncIndexes();
  return tree;
}

export interface CategoryInput {
  name: string;
  slug: string;
  /** Id of the category to put it in, or null for a main category. */
  parentId: string | null;
  isFeatured: boolean;
  isNewlyAdded: boolean;
  metaTitle: string;
  metaDescription: string;
}

export type SaveCategoryResult = "saved" | "name-taken" | "bad-parent" | "bad-image" | "not-found";

/**
 * Creates a category, or updates the one with the given id. A new category needs
 * an image. An existing one keeps its image when none is given.
 */
export async function saveCategory(
  id: string | null,
  { parentId, ...fields }: CategoryInput,
  image: File | null,
): Promise<SaveCategoryResult> {
  const tree = await prepareToWrite();

  const current = tree.find((category) => category.id === id);
  if (id && !current) return "not-found";

  const parent = tree.find((category) => category.id === parentId);
  if (parentId && !parent) return "bad-parent";
  // A category can't go inside itself, and everything inside it has to fit too.
  const branch = current ? tree.filter(({ path }) => path === current.path || path.startsWith(`${current.path}/`)) : [];
  if (branch.some((category) => category.id === parentId)) return "bad-parent";
  const levelsBelow = current ? Math.max(...branch.map(({ trail }) => trail.length)) - current.trail.length : 0;
  if ((parent?.trail.length ?? 0) + 1 + levelsBelow > MAX_LEVELS) return "bad-parent";

  // Checked before uploading, so a duplicate name doesn't cost an upload.
  const path = parent ? `${parent.path}/${fields.slug}` : fields.slug;
  if (tree.some((category) => category.path === path && category.id !== id)) return "name-taken";

  const stored = image && (await uploadImage(image, fields.slug));
  if (!stored && (image || !current)) return "bad-image";

  const values = { ...fields, parent: parent?.id ?? null, path, ...(stored && { image: stored }) };
  let replacedImage: string | undefined;
  try {
    if (!current) {
      await CategoryModel.create(values);
    } else {
      // Changing an address changes every address inside it: either all of them are saved or none.
      await mongoose.connection.transaction(async (session) => {
        const previous = await CategoryModel.findByIdAndUpdate(id, { $set: values }, { session, runValidators: true });
        if (!previous) throw new Error("The category was deleted while it was being saved.");
        replacedImage = stored ? previous.image.key : undefined;
        await storePaths(session);
      });
    }
  } catch (error) {
    if (stored) await discardImage(stored.key);
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) return "name-taken";
    throw error;
  }

  if (replacedImage) await discardImage(replacedImage);
  return "saved";
}

/** Refuses while there are categories inside, so a whole branch can't vanish with one click. */
export async function deleteCategory(id: string): Promise<"deleted" | "has-children"> {
  await connectDatabase();
  if (await CategoryModel.exists({ parent: id })) return "has-children";
  const deleted = await CategoryModel.findByIdAndDelete(id);
  if (deleted) await discardImage(deleted.image.key);
  return "deleted";
}

/** A leftover picture is harmless, so failing to delete one never fails the whole action. */
async function discardImage(key: string) {
  await deleteImage(key).catch((error) => console.error("Could not delete an unused image:", error));
}
