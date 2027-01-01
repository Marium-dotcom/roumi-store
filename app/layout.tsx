import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { Suspense } from "react";
import { BottomNav, BottomNavFallback } from "@/components/layout/bottom-nav";
import { CatalogSync } from "@/components/layout/catalog-sync";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MenuDrawer } from "@/components/layout/menu-drawer";
import { SearchPanel } from "@/components/layout/search-panel";
import { Toast } from "@/components/layout/toast";
import { categoryNodes } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { getStoreProductsOrNull } from "@/lib/store-products";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-bodoni" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: { default: "Roumi Store | Accessories & Makeup", template: "%s | Roumi Store" },
  description: "Your favorite accessories and beauty essentials, all in one place.",
};

export const viewport: Viewport = { themeColor: "#c72568" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${bodoni.variable} ${figtree.variable} antialiased`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-deep focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Suspense
          fallback={
            <>
              <BottomNavFallback />
              <MenuDrawer categories={[]} />
              <SearchPanel categories={[]} />
            </>
          }
        >
          <CategoryMenus />
        </Suspense>
        <CartDrawer />
        <Suspense>
          <Catalog />
        </Suspense>
        <Toast />
      </body>
    </html>
  );
}

async function CategoryMenus() {
  const all = await getStoreCategoriesOrNone();
  const categories = categoryNodes(all);
  return (
    <>
      <BottomNav categories={categories} />
      <MenuDrawer categories={categories} />
      <SearchPanel categories={all.map(({ id, name, trail }) => ({ id, name, trail }))} />
    </>
  );
}

async function Catalog() {
  return <CatalogSync products={await getStoreProductsOrNull()} />;
}
