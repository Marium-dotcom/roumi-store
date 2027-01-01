import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductDetails } from "@/components/product/product-details";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SectionHeading } from "@/components/ui/section-heading";
import { categoryHref } from "@/lib/category-tree";
import { isSoldOut, productHref, productsInCategory, productTitle, readSlug } from "@/lib/products";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { getStoreProducts, getStoreProductsOrNull } from "@/lib/store-products";
import type { ProductColor, ProductSummary } from "@/types/product";

type Props = PageProps<"/shop/[slug]/[[...color]]">;

const MAX_RELATED = 4;

interface Found {
  product: ProductSummary;
  color?: ProductColor;
  /** False when the address has no color but should, or has one the product doesn't have, such as one that was renamed. */
  isComplete: boolean;
}

async function findProduct(products: ProductSummary[], params: Props["params"]): Promise<Found | null> {
  const { slug, color: [colorPart, ...rest] = [] } = await params;
  const productSlug = readSlug(slug);
  const product = products.find((item) => item.slug === productSlug);
  if (!product || rest.length) return null;
  const colorSlug = colorPart === undefined ? null : readSlug(colorPart);
  const color = product.colors.find((item) => item.slug === colorSlug);
  const isComplete = product.colors.length ? Boolean(color) : colorPart === undefined;
  return { product, color, isComplete };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findProduct((await getStoreProductsOrNull()) ?? [], params);
  if (!found) return {};
  const { product, color } = found;
  const title = productTitle(product, color);
  const description = color?.description || product.description || undefined;
  return { title, description, openGraph: { title, description, images: [color?.imageUrl ?? product.imageUrl] } };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="shell py-6 lg:py-10">
      <Suspense fallback={<ProductFallback />}>
        <Product params={params} />
      </Suspense>
    </div>
  );
}

async function Product({ params }: Pick<Props, "params">) {
  const products = await getStoreProducts();
  const found = await findProduct(products, params);
  if (!found) notFound();
  const { product } = found;
  // Leads to the color shown first, so the address always matches what the page shows.
  if (!found.isComplete) redirect(productHref(product));

  const categories = await getStoreCategoriesOrNone();
  const category = categories.find((item) => item.id === product.categoryId);
  const trail = category ? categories.filter(({ path }) => `${category.path}/`.startsWith(`${path}/`)) : [];

  // From the same category first, then from the wider ones around it.
  const nearby = trail.toReversed().flatMap((item) => productsInCategory(products, categories, item));
  const related = [...new Set(nearby)].filter((item) => item !== product && !isSoldOut(item)).slice(0, MAX_RELATED);

  return (
    <>
      <Breadcrumb
        crumbs={[{ label: "Shop all", href: "/shop" }, ...trail.map((item) => ({ label: item.name, href: categoryHref(item) }))]}
        current={product.name}
        className="mb-4 lg:mb-6"
      />
      <ProductDetails key={product.id} product={product} />
      {related.length > 0 && (
        <section aria-labelledby="related" className="pb-8 pt-20 lg:pt-28">
          <SectionHeading id="related" title="You may also like" />
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}

function ProductFallback() {
  return (
    <div role="status" className="grid gap-8 pt-15 md:grid-cols-2 md:gap-10 lg:gap-20">
      <span className="sr-only">Loading</span>
      <div className="aspect-4/5 rounded-[2rem] rounded-tl-[7rem] bg-blush lg:rounded-tl-[11rem]" />
    </div>
  );
}
