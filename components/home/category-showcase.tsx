import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";

/** The layout depends on how many main categories there are: one wide picture, staggered pairs, or a grid. */
const layouts = {
  one: {
    grid: "",
    card: "",
    picture: "md:aspect-[2/1]",
    title: "lg:px-8 md:text-4xl lg:text-6xl xl:text-7xl",
    sizes: "100vw",
  },
  pairs: {
    grid: "md:grid-cols-2 md:gap-6 lg:gap-10",
    card: "md:even:mt-24",
    picture: "lg:aspect-square",
    title: "lg:px-8 md:text-4xl lg:text-6xl xl:text-7xl",
    sizes: "(min-width: 768px) 50vw, 100vw",
  },
  many: {
    grid: "md:grid-cols-2 md:gap-x-6 lg:grid-cols-3 lg:gap-x-8",
    card: "",
    picture: "lg:aspect-square",
    title: "md:text-4xl lg:px-5 lg:text-[1.75rem] xl:px-6 xl:text-4xl",
    sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  },
};

export async function CategoryShowcase() {
  const all = await getStoreCategoriesOrNone();
  const categories = childrenOf(all, null);
  if (!categories.length) return <div className="h-16 lg:h-24" />;
  const layout = layouts[categories.length === 1 ? "one" : categories.length === 2 || categories.length === 4 ? "pairs" : "many"];

  return (
    <section aria-label="Shop by category" className="shell py-16 lg:py-24">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-12 ${layout.grid}`}>
        {categories.map((category, index) => {
          const inside = childrenOf(all, category.id);
          return (
            <article key={category.id} className={layout.card}>
              <Link href={categoryHref(category)} className="group/category relative block min-w-0">
                <div
                  className={`relative aspect-[4/4.6] overflow-hidden rounded-[2rem] bg-soft ${layout.picture} ${
                    index % 2 === 0 ? "rounded-tl-[11rem] lg:rounded-tl-[17rem]" : "rounded-br-[11rem] lg:rounded-br-[17rem]"
                  }`}
                >
                  <Image
                    src={category.imageUrl}
                    alt=""
                    fill
                    sizes={layout.sizes}
                    className="object-cover transition-transform duration-1000 ease-out group-hover/category:scale-105"
                  />
                  {category.isNewlyAdded && (
                    <span className="absolute right-5 top-5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-deep">New</span>
                  )}
                </div>
                <div className="relative -mt-12 flex items-end justify-between gap-2 pl-5 pr-1 sm:-mt-14 sm:pl-7 lg:-mt-[4.5rem]">
                  <h2
                    className={`min-w-0 break-words rounded-t-[2rem] bg-white px-5 pb-4 pt-4 font-serif text-[clamp(1.75rem,18vw-1.85rem,2.6rem)] leading-none tracking-tight sm:px-6 lg:pt-5 ${layout.title}`}
                  >
                    {category.name}
                  </h2>
                  <span
                    aria-hidden="true"
                    className={`grid size-13 shrink-0 place-items-center rounded-full bg-deep text-white transition-[background-color,rotate] duration-500 group-hover/category:rotate-45 group-hover/category:bg-ink lg:size-16 ${layout === layouts.pairs && index % 2 ? "md:translate-y-8" : ""}`}
                  >
                    <ArrowUpRight className="size-6" />
                  </span>
                </div>
              </Link>
              <div className="">
                {/* {category.metaDescription && (
                  <p className="mt-1 max-w-md px-5 text-secondary-ink sm:px-7 lg:text-lg">{category.metaDescription}</p>
                )} */}
                {inside.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2 px-5 sm:px-7">
                    {inside.map((item) => (
                      <li key={item.id} className="max-w-full">
                        <Link
                          href={categoryHref(item)}
                          className="inline-flex min-h-11 items-center rounded-full bg-blush px-5 py-2 text-sm font-medium transition-colors duration-300 hover:bg-deep hover:text-white"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CategoryShowcaseFallback() {
  return (
    <div aria-hidden="true" className="shell py-16 lg:py-24">
      <div className="aspect-[4/4.6] rounded-[2rem] rounded-tl-[11rem] bg-blush md:aspect-[2/1] lg:rounded-tl-[17rem]" />
    </div>
  );
}
