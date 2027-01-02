import { Suspense } from "react";
import { Bestsellers } from "@/components/home/bestsellers";
import { CategoryShowcase, CategoryShowcaseFallback } from "@/components/home/category-showcase";
import { DealsBanner } from "@/components/home/deals-banner";
import { Hero } from "@/components/home/hero";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Newsletter } from "@/components/home/newsletter";
import { Reviews } from "@/components/home/reviews";
import { SocialGallery } from "@/components/home/social-gallery";
import { Trending } from "@/components/home/trending";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<CategoryShowcaseFallback />}>
        <CategoryShowcase />
      </Suspense>
      <Bestsellers />
      <DealsBanner />
      <NewArrivals />
      {/* <Suspense>
        <Trending />
      </Suspense> */}
      <Reviews />
      <SocialGallery />
      <Newsletter />
    </>
  );
}
