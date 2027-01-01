import "server-only";

import mongoose from "mongoose";
import { connectDatabase } from "@/lib/database";
import { slugify } from "@/lib/category-rules";
import { discardImage, isSupportedImage, uploadImage, type StoredImage } from "@/lib/image-storage";
import { CategoryModel } from "@/models/category";
import { ProductModel } from "@/models/product";
import type { ProductColor, ProductSummary } from "@/types/product";

// Every function that changes something expects its caller to have run requireAdmin() first.

/** Every product, newest first. */
export async function getProducts(): Promise<ProductSummary[]> {
  await connectDatabase();
  const products = await ProductModel.find().sort({ createdAt: -1 });
  const slugs = assignSlugs(products);
  return products.map((product) => ({
    id: product.id,
    slug: slugs.get(product.id) ?? product.id,
    name: product.name,
    categoryId: product.category.toString(),
    price: product.price,
    originalPrice: product.originalPrice ?? null,
    description: product.description,
    imageUrl: product.image.url,
    stock: product.stock ?? null,
    colors: withColorSlugs(product.colors).map(({ color, slug }) => ({
      id: color._id.toString(),
      slug,
      name: color.name,
      hex: color.hex,
      imageUrl: color.image?.url ?? null,
      price: color.price ?? null,
      originalPrice: color.originalPrice ?? null,
      description: color.description,
      stock: color.stock ?? null,
    })),
    isBestseller: product.isBestseller,
    isNewlyAdded: product.isNewlyAdded,
  }));
}

/**
 * The address of every product. Ones saved without an address get theirs here,
 * oldest first, so it stays the same until it is stored. Expects the newest first.
 */
function assignSlugs(products: { id?: string; name: string; slug?: string | null }[]): Map<string, string> {
  const taken = new Set(products.flatMap((product) => product.slug ?? []));
  const slugs = new Map<string, string>();
  for (const product of products.toReversed()) {
    const slug = product.slug ?? freeSlug(product.name, taken, "product");
    taken.add(slug);
    if (product.id) slugs.set(product.id, slug);
  }
  return slugs;
}

/** Such as "rose-lipstick", or "rose-lipstick-2" when that is taken. */
function freeSlug(name: string, taken: Set<string>, fallback: string): string {
  const base = slugify(name) || fallback;
  let slug = base;
  for (let number = 2; taken.has(slug); number++) slug = `${base}-${number}`;
  return slug;
}

/** Different names can give the same address, such as "Rose" and "Rosé", so these get a number too. */
function withColorSlugs<Color extends { name: string }>(colors: Color[]): { color: Color; slug: string }[] {
  const taken = new Set<string>();
  return colors.map((color) => {
    const slug = freeSlug(color.name, taken, "color");
    taken.add(slug);
    return { color, slug };
  });
}

/** Stores the address of products saved before they had one. Returns every address in use. */
async function storeSlugs(): Promise<Set<string>> {
  const products = await ProductModel.find().sort({ createdAt: -1 }).select("name slug");
  const slugs = assignSlugs(products);
  const missing = products.filter((product) => !product.slug);
  // Without touching updatedAt, which saveProduct() uses to notice other changes.
  for (const product of missing) {
    await ProductModel.updateOne({ _id: product._id }, { $set: { slug: slugs.get(product.id) } }, { timestamps: false });
  }
  return new Set(slugs.values());
}

export interface ColorInput extends Omit<ProductColor, "id" | "slug" | "imageUrl"> {
  /** Null for a color that hasn't been saved before. */
  id: string | null;
  /** A new picture. Without one, a saved color keeps the picture it has. */
  image: File | null;
}

export type ProductInput = Omit<ProductSummary, "id" | "slug" | "imageUrl" | "colors"> & { colors: ColorInput[] };

export type SaveProductResult = "saved" | "bad-category" | "bad-image" | "bad-color-image" | "not-found";

/**
 * Creates a product, or updates the one with the given id. A new product needs
 * an image. An existing one keeps its image when none is given.
 */
export async function saveProduct(
  id: string | null,
  { categoryId, colors, ...fields }: ProductInput,
  image: File | null,
): Promise<SaveProductResult> {
  await connectDatabase();

  // Everything is checked before uploading, so a mistake doesn't cost an upload.
  const current = id ? await ProductModel.findById(id) : null;
  if (id && !current) return "not-found";
  if (!(await CategoryModel.exists({ _id: categoryId }))) return "bad-category";
  if (image ? !(await isSupportedImage(image)) : !current) return "bad-image";
  for (const color of colors) if (color.image && !(await isSupportedImage(color.image))) return "bad-color-image";

  const slugs = await storeSlugs();
  const [newImage, ...newColorImages] = await uploadAll([image, ...colors.map((color) => color.image)]);
  const discardNew = () => discardAll([newImage, ...newColorImages]);

  const values = {
    ...fields,
    category: categoryId,
    image: newImage ?? current?.image,
    colors: colors.map(({ id: colorId, ...details }, index) => {
      const saved = current?.colors.find((color) => color._id.toString() === colorId);
      return { ...details, _id: saved?._id ?? new mongoose.Types.ObjectId(), image: newColorImages[index] ?? saved?.image ?? null };
    }),
  };

  try {
    if (!current) {
      await ProductModel.create({ ...values, slug: freeSlug(fields.name, slugs, "product") });
      return "saved";
    }
    // Only if nobody saved it in the meantime: their pictures could otherwise be lost or left behind.
    const { matchedCount } = await ProductModel.updateOne(
      { _id: current._id, updatedAt: current.updatedAt },
      { $set: values },
      { runValidators: true },
    );
    if (!matchedCount) {
      await discardNew();
      return "not-found";
    }
  } catch (error) {
    await discardNew();
    throw error;
  }

  const kept = new Set([values.image, ...values.colors.map((color) => color.image)].map((stored) => stored?.key));
  await discardAll(storedImages(current).filter((stored) => !kept.has(stored.key)));
  return "saved";
}

export async function deleteProduct(id: string) {
  await connectDatabase();
  const deleted = await ProductModel.findByIdAndDelete(id);
  if (deleted) await discardAll(storedImages(deleted));
}

const storedImages = (product: { image: StoredImage; colors: { image?: StoredImage | null }[] }): StoredImage[] =>
  [product.image, ...product.colors.map((color) => color.image)].filter((image) => image != null);

const discardAll = (images: (StoredImage | null)[]) => Promise.all(images.map((image) => image && discardImage(image.key)));

/** Uploads the files that are there, keeping their places. If one fails, the others are removed again. */
async function uploadAll(files: (File | null)[]): Promise<(StoredImage | null)[]> {
  const uploads = await Promise.allSettled(files.map((file) => file && uploadImage(file, "product")));
  const failed = uploads.find((upload) => upload.status === "rejected");
  const stored = uploads.map((upload) => (upload.status === "fulfilled" ? upload.value : null));
  if (failed) {
    await discardAll(stored);
    throw failed.reason;
  }
  return stored;
}
