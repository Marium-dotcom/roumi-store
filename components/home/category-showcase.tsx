import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Bow } from "@/components/brand/decor";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";

/** The layout depends on how many main categories there are: one wide picture, pairs, or a grid. */
const layouts = {
  one: {
    grid: "",
    card: "md:aspect-[2/1]",
    title: "lg:text-8xl",
    sizes: "100vw",
  },
  pairs: {
    grid: "md:grid-cols-2",
    card: "lg:aspect-[8/9]",
    title: "md:text-5xl lg:text-7xl xl:text-8xl",
    sizes: "(min-width: 768px) 50vw, 100vw",
  },
  many: {
    grid: "md:grid-cols-2 lg:grid-cols-3",
    card: "",
    title: "md:text-5xl xl:text-6xl",
    sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  },
};

/** Posters with the name inside the picture, over a rosy fade that makes any picture match the store. */
export async function CategoryShowcase() {
  const all = await getStoreCategoriesOrNone();
  const categories = childrenOf(all, null);
  if (!categories.length) return <div className="h-16 lg:h-24" />;
  const layout = layouts[categories.length === 1 ? "one" : categories.length === 2 || categories.length === 4 ? "pairs" : "many"];

  return (
    <section aria-label="Shop by category" className="shell py-16 lg:py-24">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 ${layout.grid}`}>
        {categories.map((category) => {
          const inside = childrenOf(all, category.id);
          return (
            <article
              key={category.id}
              className={`group/category relative isolate flex aspect-4/5 flex-col justify-end overflow-hidden rounded-[2rem] bg-soft text-white transition-shadow duration-500 hover:shadow-bloom sm:rounded-[2.5rem] ${layout.card}`}
            >
              <Image
                src={category.imageUrl}
                alt=""
                fill
                sizes={layout.sizes}
                className="-z-10 object-cover transition-transform duration-1000 ease-out group-hover/category:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-t from-deep from-8% via-deep/75 via-38% to-transparent to-70%"
              />
              {category.isNewlyAdded && (
                <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-deep sm:left-7 sm:top-7">New</span>
              )}
              <div className="flex flex-col items-center px-5 pb-8 text-center sm:px-8 lg:pb-12">
                <Bow className="w-10 group-hover/category:animate-wiggle lg:w-12" />
                <h2 className={`mt-3 max-w-full break-words font-serif text-[clamp(2.5rem,14vw,4.5rem)] italic leading-none tracking-tight ${layout.title}`}>
                  <Link
                    href={categoryHref(category)}
                    className="outline-none after:absolute after:inset-0 after:rounded-[2rem] focus-visible:after:outline-3 focus-visible:after:-outline-offset-8 focus-visible:after:outline-white sm:after:rounded-[2.5rem]"
                  >
                    {category.name}
                  </Link>
                </h2>
                <div className="mt-6 flex max-w-full flex-wrap justify-center gap-2.5 lg:mt-8">
                  {/* Part of the link that covers the picture. */}
                  <span
                    aria-hidden="true"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-white px-6 font-semibold text-deep transition-colors duration-300 group-hover/category:bg-blush"
                  >
                    Shop now
                    <ArrowRight className="size-4.5 transition-transform duration-300 group-hover/category:translate-x-1" />
                  </span>
                  {inside.length > 0 && (
                    <ul className="contents">
                      {inside.map((item) => (
                        <li key={item.id} className="relative z-10 max-w-full">
                          <Link
                            href={categoryHref(item)}
                            className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-white bg-deep/40 px-5 py-2 font-medium outline-white transition-colors duration-300 hover:bg-white hover:text-deep"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CategoryShowcaseFallback() {
  const poster = "aspect-4/5 rounded-[2rem] bg-soft sm:rounded-[2.5rem] lg:aspect-[8/9]";
  return (
    <div aria-hidden="true" className="shell grid gap-4 py-16 sm:gap-6 md:grid-cols-2 lg:py-24">
      <div className={poster} />
      <div className={`${poster} max-md:hidden`} />
    </div>
  );
}
