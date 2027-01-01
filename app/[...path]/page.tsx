import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogPage } from "@/components/product/catalog-page";
import { CategoryLinks } from "@/components/product/category-links";
import { MAX_LEVELS } from "@/lib/category-rules";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { productsInCategory } from "@/lib/products";
import { getStoreCategories, getStoreCategoriesOrNone } from "@/lib/store-categories";
import { getStoreProducts } from "@/lib/store-products";
import type { CategorySummary } from "@/types/category";

type Props = PageProps<"/[...path]">;

/** The category address in the URL, or null when it can't be one. */
async function readPath(params: Props["params"]): Promise<string | null> {
  const { path } = await params;
  if (path.length > MAX_LEVELS) return null;
  try {
    return path.map(decodeURIComponent).join("/").normalize("NFC");
  } catch {
    return null;
  }
}

const findCategory = (categories: CategorySummary[], path: string | null) =>
  categories.find((category) => category.path === path);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = await readPath(params);
  const category = path && findCategory(await getStoreCategoriesOrNone(), path);
  if (!category) return {};

  const title = category.metaTitle || category.name;
  const description = category.metaDescription || undefined;
  return { title, description, openGraph: { title, description, images: [category.imageUrl] } };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<CategoryFallback />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<Props, "params">) {
  const path = await readPath(params);
  if (!path) notFound();

  const categories = await getStoreCategories();
  const category = findCategory(categories, path);
  if (!category) notFound();

  const ancestors = categories.filter((item) => category.path.startsWith(`${item.path}/`));

  // The deepest categories show their neighbours instead, so it's easy to move between them.
  const inside = childrenOf(categories, category.id);
  const parent = inside.length ? category : ancestors.at(-1);
  const links = parent && [
    { label: `All ${parent.name}`, href: categoryHref(parent), isCurrent: parent === category },
    ...childrenOf(categories, parent.id).map((item) => ({
      label: item.name,
      href: categoryHref(item),
      isCurrent: item === category,
    })),
  ];

  return (
    <CatalogPage
      title={category.name}
      description={category.metaDescription}
      crumbs={ancestors.map((item) => ({ label: item.name, href: categoryHref(item) }))}
      products={productsInCategory(await getStoreProducts(), categories, category)}
      links={links && <CategoryLinks links={links} />}
    />
  );
}

function CategoryFallback() {
  return (
    <div role="status" className="min-h-dvh">
      <span className="sr-only">Loading</span>
      <div className="h-52 bg-linear-to-r from-soft to-blush lg:h-72" />
    </div>
  );
}
