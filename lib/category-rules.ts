/** Rules shared by the category form and its server action. */

export const SITE_NAME = "Roumi Store";

/** Main category, sub-category, and one more inside that: Makeup, Lips, Lipstick. */
export const MAX_LEVELS = 3;

/** Marks cached category data, so a change can clear it. */
export const CATEGORIES_TAG = "categories";

export const MAX_NAME = 60;
export const MAX_META_TITLE = 70;
export const MAX_META_DESCRIPTION = 200;

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_HELP = "JPG, PNG or WebP, up to 4 MB.";

/** Keeps Arabic and other letters, and drops accents from Latin ones. */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/** The full page title, in the same format as the root layout's title template. */
export const categoryMetaTitle = (name: string, metaTitle: string) => `${metaTitle.trim() || name.trim()} | ${SITE_NAME}`;
