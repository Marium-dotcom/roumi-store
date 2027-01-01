export interface Product {
  id: string;
  name: string;
  /** Slug of the main category. */
  category: string;
  /** Slug of the sub-category. */
  type: string;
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
