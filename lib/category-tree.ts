import type { CategorySummary } from "@/types/category";

/** The categories directly inside another one, or the main ones for null. */
export const childrenOf = (categories: CategorySummary[], parentId: string | null) =>
  categories.filter((category) => category.parentId === parentId);

/** Encoded, so it matches the browser's address for names in Arabic too. */
export const categoryHref = ({ path }: Pick<CategorySummary, "path">) => `/${encodeURI(path)}`;

/** A category with everything inside it, for menus. */
export interface CategoryNode {
  name: string;
  href: string;
  imageUrl: string;
  children: CategoryNode[];
}

export const categoryNodes = (categories: CategorySummary[], parentId: string | null = null): CategoryNode[] =>
  childrenOf(categories, parentId).map((category) => ({
    name: category.name,
    href: categoryHref(category),
    imageUrl: category.imageUrl,
    children: categoryNodes(categories, category.id),
  }));
