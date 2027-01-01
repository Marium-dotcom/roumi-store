import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryManager } from "@/components/admin/category-manager";
import { PageBanner } from "@/components/product/catalog-page";
import { getCategories } from "@/lib/categories";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Categories", robots: { index: false, follow: false } };

export default function CategoriesPage() {
  return (
    <>
      <PageBanner
        title="Categories"
        description="Add categories and sub-categories, and see how they will look in search results."
        crumbs={[{ label: "Dashboard", href: "/dashboard" }]}
      />
      <div className="shell min-h-96 py-10 lg:py-16">
        <Suspense fallback={<p className="text-secondary-ink">One moment…</p>}>
          <Categories />
        </Suspense>
      </div>
    </>
  );
}

async function Categories() {
  await requireAdmin();
  return <CategoryManager categories={await getCategories()} />;
}
