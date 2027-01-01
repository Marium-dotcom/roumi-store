export type CategoryField = "name" | "parent" | "image" | "metaTitle" | "metaDescription";

export interface CategoryFormState {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Partial<Record<CategoryField, string>>;
}

/** What the admin list needs, safe to send to the browser. */
export interface CategorySummary {
  id: string;
  parentId: string | null;
  name: string;
  /** Full address, such as "makeup/lips/lipstick". */
  path: string;
  /** Names from the main category down, such as ["Makeup", "Lips", "Lipstick"]. */
  trail: string[];
  imageUrl: string;
  isFeatured: boolean;
  isNewlyAdded: boolean;
  metaTitle: string;
  metaDescription: string;
}
