import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { trends } from "@/data/site";

export function Trending() {
  return (
    <section aria-labelledby="trending" className="bg-linear-to-b from-blush to-soft py-16 lg:py-28">
      <div className="shell">
        <SectionHeading id="trending" title="Trending Now" text="Three looks we can’t stop wearing." />
        <ul className="grid gap-4 md:grid-cols-4 md:grid-rows-2 lg:gap-6">
          {trends.map((trend, index) => (
            <li key={trend.title} className={index === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2"}>
              <Link
                href={trend.href}
                className={`group/trend relative flex overflow-hidden rounded-[2rem] bg-soft ${
                  index === 0 ? "aspect-[4/5] md:aspect-auto md:h-full md:min-h-[38rem]" : "aspect-[5/4] md:aspect-auto md:h-full md:min-h-72"
                }`}
              >
                <Image
                  src={trend.image}
                  alt={trend.imageAlt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  style={{ objectPosition: trend.focus }}
                  className="object-cover transition-transform duration-1000 ease-out group-hover/trend:scale-105"
                />
                <span className="relative mt-auto w-full bg-linear-to-t from-ink/80 to-transparent p-6 pt-24 text-white lg:p-8 lg:pt-28">
                  <span className={`block font-serif leading-tight ${index === 0 ? "text-4xl lg:text-6xl" : "text-3xl lg:text-4xl"}`}>
                    {trend.title}
                  </span>
                  <span className="mt-2 inline-block font-medium underline decoration-white/50 decoration-1 underline-offset-4 transition-colors group-hover/trend:decoration-white">
                    {trend.caption}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
