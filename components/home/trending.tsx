import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Bow, Sparkle } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import type { CategorySummary } from "@/types/category";

const MAX_PHOTOS = 4;

/** Each photo leans its own way, and every other one hangs a little lower. */
const leans = ["-rotate-3", "rotate-2 md:mt-10", "-rotate-2", "rotate-3 md:mt-10"];

/** Shows the first categories marked as featured, or nothing when there are none. */
export async function Trending() {
  const all = await getStoreCategoriesOrNone();
  const featured = all.filter((category) => category.isFeatured).slice(0, MAX_PHOTOS);
  if (!featured.length) return null;

  return (
    <section
      aria-labelledby="trending"
      className="relative overflow-hidden bg-soft bg-[radial-gradient(#fff_3px,transparent_3.5px)] bg-size-[2.25rem_2.25rem] py-16 lg:py-28"
    >
      <Sparkle className="absolute left-[6%] top-24 w-6 max-sm:hidden animate-twinkle text-primary/60" />
      <Sparkle className="absolute right-[8%] top-40 w-4 animate-twinkle text-primary/60 [animation-delay:1.2s]" />
      {featured.length === 1 ? (
        <Spotlight category={featured[0]} inside={childrenOf(all, featured[0].id)} />
      ) : (
        <PhotoWall categories={featured} />
      )}
    </section>
  );
}

function PhotoWall({ categories }: { categories: CategorySummary[] }) {
  return (
    <div className="shell">
      <div className="text-center">
        <h2 id="trending" className="font-serif text-5xl italic leading-none tracking-tight text-deep sm:text-6xl lg:text-7xl">
          Trending Now
        </h2>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-medium text-secondary-ink shadow-petal">
          What we can’t stop wearing
          <Heart aria-hidden="true" className="size-4 fill-primary text-primary" />
        </p>
      </div>
      {/* Swipes sideways on phones, with room around the photos for their tape and tilt. */}
      <ul className="no-scrollbar -mx-[clamp(1rem,4vw,2.5rem)] mt-6 flex snap-x snap-mandatory scroll-px-8 items-start gap-6 overflow-x-auto px-8 py-8 md:mx-0 md:mt-10 md:justify-center md:overflow-visible md:px-0 lg:gap-10">
        {categories.map((category, index) => (
          <li key={category.id} className={`w-[74%] max-w-80 shrink-0 snap-center md:w-auto md:max-w-96 md:flex-1 md:shrink ${leans[index]}`}>
            <Link href={categoryHref(category)} className="group/photo block text-center">
              <Polaroid category={category} sizes="(min-width: 768px) 30vw, 74vw">
                <h3 className="break-words font-serif text-2xl italic leading-tight transition-colors duration-300 group-hover/photo:text-deep lg:text-3xl">
                  {category.name}
                </h3>
                <ParentName category={category} />
              </Polaroid>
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
        className="group/photo mx-auto block w-full max-w-72 -rotate-3 pt-5 sm:max-w-sm md:mr-0"
      >
        <Polaroid category={category} sizes="(min-width: 640px) 24rem, 18rem">
          <Heart aria-hidden="true" className="mx-auto size-7 fill-primary text-primary" />
        </Polaroid>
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

/** An instant photo taped to the wall, with its caption written underneath. */
function Polaroid({ category, sizes, children }: { category: CategorySummary; sizes: string; children: React.ReactNode }) {
  return (
    <span className="relative block rounded-2xl bg-white p-3 pb-5 shadow-bloom transition-[rotate,translate] duration-500 ease-out group-hover/photo:-translate-y-2 group-hover/photo:rotate-2 lg:p-4 lg:pb-6">
      <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 -rotate-3 bg-primary/35" />
      <span className="relative block aspect-4/5 overflow-hidden rounded-lg bg-soft">
        <Image src={category.imageUrl} alt="" fill sizes={sizes} className="object-cover transition-transform duration-1000 ease-out group-hover/photo:scale-105" />
      </span>
      {category.isNewlyAdded && (
        <span className="absolute -right-3 -top-3 z-10 grid size-14 rotate-12 place-items-center rounded-full bg-deep text-sm font-semibold text-white shadow-petal">
          New
        </span>
      )}
      <Bow className="absolute -left-3 -top-3 z-10 w-14 -rotate-[25deg] text-deep" />
      <span className="block pt-4">{children}</span>
    </span>
  );
}

/** Says where a sub-category belongs, such as "in Makeup". */
function ParentName({ category }: { category: CategorySummary }) {
  const parent = category.trail.at(-2);
  return parent ? <p className="mt-1 text-sm text-secondary-ink">in {parent}</p> : null;
}
