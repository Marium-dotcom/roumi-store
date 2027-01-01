import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { getCategories } from "@/lib/categories";
import { CATEGORIES_TAG } from "@/lib/category-rules";

async function readCategories() {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  cacheLife("minutes");
  return getCategories();
}

/**
 * Categories for the store pages. They are kept between visits, and read again
 * as soon as an admin changes one. Waiting for a visit keeps the database out of the build.
 */
export const getStoreCategories = cache(async () => {
  await connection();
  return readCategories();
});

/** For menus and home page sections, which should still work when the database is down. */
export const getStoreCategoriesOrNone = cache(async () => {
  await connection();
  try {
    return await readCategories();
  } catch (error) {
    console.error("Could not load the categories:", error);
    return [];
  }
});
