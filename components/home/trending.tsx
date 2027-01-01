import Image from "next/image";
import Link from "next/link";
import { Bow, Sparkle } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import type { CategorySummary } from "@/types/category";

const MAX_WINDOWS = 4;

/** Columns from tablets up. With three, the middle window is the tallest. */
const columns: Record<number, string> = {
  2: "md:mx-auto md:max-w-4xl md:grid-cols-2 lg:gap-x-14",
  3: "md:grid-cols-[1fr_1.22fr_1fr] lg:gap-x-12",
  4: "md:grid-cols-4 lg:gap-x-8",
};

/** Shows the first categories marked as featured, or nothing when there are none. */
export async function Trending() {
  const all = await getStoreCategoriesOrNone();
  const featured = all.filter((category) => category.isFeatured).slice(0, MAX_WINDOWS);
  if (!featured.length) return null;

  return (
    <section
      aria-labelledby="trending"
      className="relative overflow-hidden bg-linear-to-b from-blush to-soft py-16 lg:py-28"
    >
      <Sparkle className="absolute left-[6%] top-24 w-6 animate-twinkle text-primary/60" />
      <Sparkle className="absolute right-[8%] top-40 w-4 animate-twinkle text-primary/60 [animation-delay:1.2s]" />
      {featured.length === 1 ? (
        <Spotlight category={featured[0]} inside={childrenOf(all, featured[0].id)} />
      ) : (
        <WindowRow categories={featured} />
      )}
    </section>
  );
}

function WindowRow({ categories }: { categories: CategorySummary[] }) {
  return (
    <div className="shell">
      <div className="text-center">
        <h2 id="trending" className="font-serif text-[2.35rem] leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.5rem]">
          Trending Now
        </h2>
        <p className="mt-3 text-secondary-ink">What we can’t stop wearing.</p>
      </div>
      {/* Swipes sideways on phones, with space at the top for the bows. From tablets up, pictures and captions share rows, so every picture stands on the same line. */}
      <ul
        className={`no-scrollbar -mx-[clamp(1rem,4vw,2.5rem)] mt-4 flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,2.5rem)] gap-5 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-2 pt-8 md:mx-0 md:mt-8 md:grid md:gap-y-0 md:overflow-visible md:px-0 ${columns[categories.length]}`}
      >
        {categories.map((category) => (
          <li key={category.id} className="w-[72%] max-w-80 shrink-0 snap-start md:row-span-2 md:grid md:w-auto md:max-w-none md:grid-rows-subgrid">
            <Link
              href={categoryHref(category)}
              className="group/window block rounded-[2rem] text-center md:row-span-2 md:grid md:grid-rows-subgrid"
            >
              <ArchedPicture category={category} sizes="(min-width: 768px) 38vw, 72vw" />
              <div>
                <h3 className="mt-6 break-words font-serif text-3xl leading-tight md:text-2xl transition-colors duration-300 group-hover/window:text-deep lg:text-3xl xl:text-4xl">
                  {category.name}
                </h3>
                <ParentName category={category} />
                <span className="mt-2 inline-block font-medium text-deep underline decoration-primary/40 decoration-1 underline-offset-4 transition-colors group-hover/window:decoration-deep">
                  Shop now
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A single featured category gets the whole section to itself. */
function Spotlight({ category, inside }: { category: CategorySummary; inside: CategorySummary[] }) {
  return (
    <div className="shell grid items-center gap-10 md:grid-cols-2 lg:gap-20">
      <Link
        href={categoryHref(category)}
        tabIndex={-1}
        aria-hidden="true"
        className="group/window mx-auto block w-full max-w-72 pt-5 sm:max-w-sm md:mr-0 lg:max-w-md"
      >
        <ArchedPicture category={category} sizes="(min-width: 640px) 28rem, 18rem" />
      </Link>
      <div className="flex min-w-0 flex-col items-center text-center md:items-start md:text-left">
        <h2 id="trending" className="font-serif text-2xl italic text-deep lg:text-3xl">
          Trending Now
        </h2>
        <h3 className="mt-2 max-w-full break-words font-serif text-6xl leading-none tracking-tight lg:text-8xl">{category.name}</h3>
        <ParentName category={category} />
        <p className="mt-5 max-w-sm text-secondary-ink lg:text-lg">{category.metaDescription || "What we can’t stop wearing."}</p>
        {inside.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {inside.map((item) => (
              <li key={item.id} className="max-w-full">
                <Link
                  href={categoryHref(item)}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-5 py-2 text-sm font-medium transition-colors duration-300 hover:bg-deep hover:text-white"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8">
          <ButtonLink href={categoryHref(category)}>Shop {category.name}</ButtonLink>
        </div>
      </div>
    </div>
  );
}

/** A shop window: an arch with a fine frame inside it and a bow at the top. */
function ArchedPicture({ category, sizes }: { category: CategorySummary; sizes: string }) {
  return (
    <span className="relative block self-end">
      <span className="arch relative block overflow-hidden bg-soft shadow-bloom">
        <Image
          src={category.imageUrl}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-1000 ease-out group-hover/window:scale-105"
        />
        <span className="arch absolute inset-x-3 top-3 border border-white/80 transition-[scale] duration-700 ease-out group-hover/window:scale-[0.96] lg:inset-x-4 lg:top-4" />
      </span>
      <Bow className="absolute left-1/2 top-0 w-16 -translate-x-1/2 -translate-y-[45%] text-deep transition-[rotate] duration-500 group-hover/window:rotate-6 lg:w-20" />
      {category.isNewlyAdded && (
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full bg-white px-4 py-1 text-sm font-semibold text-deep shadow-petal">
          New
        </span>
      )}
    </span>
  );
}

/** Says where a sub-category belongs, such as "in Makeup". */
function ParentName({ category }: { category: CategorySummary }) {
  const parent = category.trail.at(-2);
  return parent ? <p className="mt-1 text-sm text-secondary-ink">in {parent}</p> : null;
}
