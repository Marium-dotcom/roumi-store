import type { Review } from "@/types/catalog";

export const FREE_SHIPPING_THRESHOLD = 999;

/** TODO before launch: what delivery costs below the threshold, in EGP. While null, customers read that you will confirm it by phone. */
export const DELIVERY_FEE: number | null = null;

export const announcements = ["Free Shipping on Orders Over EGP 999", "Easy Returns", "Secure Payment"];

/** TODO before launch: replace with the real domain. Shown in the search preview. */
export const siteDomain = "roumistore.example";

/** TODO before launch: replace with Roumi's real contact details and profiles. */
export const contact = {
  email: "hello@roumistore.example",
  phone: "+20 100 000 0000",
  location: "Cairo, Egypt",
};

export const socials = [
  { name: "Instagram", href: "https://www.instagram.com/" },
  { name: "TikTok", href: "https://www.tiktok.com/" },
  { name: "Facebook", href: "https://www.facebook.com/" },
] as const;

/** TODO before launch: sample copy for layout only. Replace with genuine customer reviews. */
export const reviews: Review[] = [
  {
    id: "r1",
    name: "Nour A.",
    city: "Cairo",
    rating: 5,
    quote: "The bag is even prettier in person. The pink is so soft, and it goes with everything I own.",
  },
  {
    id: "r2",
    name: "Salma K.",
    city: "Alexandria",
    rating: 5,
    quote: "I ordered one bow and came back for three more. They hold all day and feel really well made.",
  },
  {
    id: "r3",
    name: "Hana M.",
    city: "Giza",
    rating: 4,
    quote: "The palette has all my shades in one place. Opening the parcel felt like a present to myself.",
  },
];

export const gallery = [
  { image: "/images/editorial/satin-flatlay.jpg", alt: "Beaded earrings, lipstick and a brush on pink satin" },
  { image: "/images/editorial/lipstick-hand.jpg", alt: "A hand with metallic pink nails holding a pink lipstick" },
  { image: "/images/products/crystal-brushes.jpg", alt: "Pink makeup brushes with glittering handles on a mirror" },
  { image: "/images/editorial/vanity.jpg", alt: "A pink and white makeup organiser under fairy lights" },
  { image: "/images/editorial/swatches.jpg", alt: "Lipstick swatches from nude to red on pink" },
  { image: "/images/editorial/crimson-flatlay.jpg", alt: "Gold hoops, lipsticks and sunglasses on a rose background" },
];
