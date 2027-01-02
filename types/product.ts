export type ProductField = "name" | "category" | "image" | "price" | "originalPrice" | "stock" | "description" | "colors";

export interface ProductFormState {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Partial<Record<ProductField, string>>;
}

export interface ProductColor {
  id: string;
  /** The end of its address in the store: /shop/[product]/[color]. Made from its name. */
  slug: string;
  /** Empty when it uses the product's name. Read names with colorName(). */
  name: string;
  /** Such as "#e83e83", for the little circle customers choose from. */
  hex: string;
  /** Null when it uses the product's own picture. */
  imageUrl: string | null;
  /** Null when it uses the product's price. Read prices with colorPricing(). */
  price: number | null;
  originalPrice: number | null;
  /** Empty when it uses the product's description. */
  description: string;
  /** Null until the admin fills it in. */
  stock: number | null;
}

/** A saved product, safe to send to the browser. */
export interface ProductSummary {
  id: string;
  /** Its address in the store: /shop/[slug], with the color after it if one is chosen. */
  slug: string;
  name: string;
  categoryId: string;
  /** In EGP. */
  price: number;
  /** Price before the discount, or null when it isn't on offer. */
  originalPrice: number | null;
  description: string;
  imageUrl: string;
  /** Pieces left. Null when the colors have their own stock, or until the admin fills it in. */
  stock: number | null;
  /** Empty when it comes in one color. */
  colors: ProductColor[];
  isBestseller: boolean;
  isNewlyAdded: boolean;
}
