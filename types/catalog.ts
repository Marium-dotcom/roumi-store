export type CategorySlug = "accessories" | "makeup";

export type AccessoryType = "jewelry" | "hair-accessories" | "sunglasses" | "bags" | "other-accessories";
export type MakeupType = "lipsticks" | "lip-gloss" | "eyeshadow" | "beauty-products";
export type ProductType = AccessoryType | MakeupType;

export interface Subcategory {
  slug: ProductType;
  name: string;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  subcategories: Subcategory[];
}

export interface Product {
  id: string;
  name: string;
  category: CategorySlug;
  type: ProductType;
  /** Current price in EGP. */
  price: number;
  /** Price before discount in EGP. Omit when the product is not on offer. */
  originalPrice?: number;
  /** Average rating, 0 to 5. */
  rating: number;
  image: string;
  imageAlt: string;
  description: string;
  isBestseller?: boolean;
  isNew?: boolean;
}

export interface Review {
  id: string;
  name: string;
  city: string;
  rating: number;
  quote: string;
}

export interface EditorialTile {
  title: string;
  caption: string;
  href: string;
  image: string;
  imageAlt: string;
  /** CSS object-position, when the default centre crop loses the subject. */
  focus?: string;
}
