import type { EditorialTile, Review } from "@/types/catalog";

export const FREE_SHIPPING_THRESHOLD = 999;

export const announcements = ["Free Shipping on Orders Over EGP 999", "Easy Returns", "Secure Payment"];

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Accessories", href: "/accessories" },
  { label: "Makeup", href: "/makeup" },
];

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

export const trends: EditorialTile[] = [
  {
    title: "Bows, always",
    caption: "Shop hair accessories",
    href: "/accessories?type=hair-accessories",
    image: "/images/editorial/bow-hair.jpg",
    imageAlt: "Long dark hair tied back with a large ivory bow",
  },
  {
    title: "A lip for every mood",
    caption: "Shop lipsticks",
    href: "/makeup?type=lipsticks",
    image: "/images/editorial/lipsticks-macro.jpg",
    imageAlt: "A row of five lipsticks from rose to coral",
    focus: "50% 20%",
  },
  {
    title: "Barely-there jewels",
    caption: "Shop jewelry",
    href: "/accessories?type=jewelry",
    image: "/images/editorial/pearls.jpg",
    imageAlt: "Layered fine necklaces worn with a white shirt",
    focus: "50% 36%",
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
