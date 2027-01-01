import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/catalog";

export function CategoryShowcase() {
  return (
    <section aria-label="Shop by category" className="shell py-16 lg:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-2 md:gap-6 lg:gap-10">
        {categories.map((category, index) => (
          <article key={category.slug} className={index === 1 ? "md:mt-24" : ""}>
            <Link href={`/${category.slug}`} className="group/category relative block">
              <div
                className={`relative aspect-[4/4.6] overflow-hidden bg-soft lg:aspect-square ${
                  index === 0 ? "rounded-[2rem] rounded-tl-[11rem] lg:rounded-tl-[17rem]" : "rounded-[2rem] rounded-br-[11rem] lg:rounded-br-[17rem]"
                }`}
              >
                <Image
                  src={category.image}
                  alt={category.imageAlt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-1000 ease-out group-hover/category:scale-105"
                />
              </div>
              <div className="relative -mt-12 flex items-end justify-between gap-2 pl-5 pr-1 sm:-mt-14 sm:pl-7 lg:-mt-[4.5rem]">
                <h2 className="rounded-t-[2rem] bg-white px-5 pb-4 pt-4 font-serif text-[clamp(2.1rem,10.5vw,2.6rem)] sm:px-6 leading-none tracking-tight md:text-4xl lg:px-8 lg:pt-5 lg:text-6xl xl:text-7xl">
                  {category.name}
                </h2>
                <span
                  aria-hidden="true"
                  className={`grid size-13 shrink-0 place-items-center rounded-full bg-deep text-white transition-[background-color,rotate] duration-500 group-hover/category:rotate-45 group-hover/category:bg-ink lg:size-16 ${index === 1 ? "md:translate-y-8" : ""}`}
                >
                  <ArrowUpRight className="size-6" />
                </span>
              </div>
            </Link>
            <p className="mt-1 max-w-md px-5 text-secondary-ink sm:px-7 lg:text-lg">{category.description}</p>
            <ul className="mt-4 flex flex-wrap gap-2 px-5 sm:px-7">
              {category.subcategories.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${category.slug}?type=${item.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-blush px-5 text-sm font-medium transition-colors duration-300 hover:bg-deep hover:text-white"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
