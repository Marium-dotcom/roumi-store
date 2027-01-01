import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductManager } from "@/components/admin/product-manager";
import { PageBanner } from "@/components/product/catalog-page";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { getCategories } from "@/lib/categories";
import { getProducts } from "@/lib/product-records";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Products", robots: { index: false, follow: false } };

export default function ProductsPage() {
  return (
    <>
      <PageBanner
        title="Products"
        description="Add what you sell, and keep prices and details up to date."
        crumbs={[{ label: "Dashboard", href: "/dashboard" }]}
      />
      <div className="shell min-h-96 py-10 lg:py-16">
        <Suspense fallback={<p className="text-secondary-ink">One moment…</p>}>
          <Products />
        </Suspense>
      </div>
    </>
  );
}

async function Products() {
  await requireAdmin();
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  if (!categories.length && !products.length) {
    return (
      <EmptyState title="Start with a category" text="Every product belongs to one, so add your first category before your products.">
        <ButtonLink href="/dashboard/categories">Add a category</ButtonLink>
      </EmptyState>
    );
  }
  return <ProductManager categories={categories} products={products} />;
}
