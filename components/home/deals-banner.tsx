import Image from "next/image";
import { Sparkle } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";

export function DealsBanner() {
  return (
    <section aria-labelledby="deals" className="shell">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-linear-to-br from-deep via-primary to-[#ff9ec4] text-white lg:rounded-[3rem]">
        <div className="deals-photo relative -z-10 aspect-[4/3] w-full md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[58%]">
          <Image
            src="/images/editorial/mirror-flatlay.jpg"
            alt="Lipsticks reflected in a gold-framed mirror beside a pink telephone"
            fill
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="px-7 pb-12 max-md:-mt-2 max-md:text-center md:flex md:min-h-[27rem] md:max-w-[56%] md:flex-col md:items-start md:justify-center md:p-14 lg:min-h-[32rem] lg:p-20">
          <h2 id="deals" className="font-serif leading-none">
            <span className="block text-3xl italic lg:text-4xl">Special Deals</span>
            <span className="mt-3 block text-[clamp(3.25rem,7.4vw,6.5rem)] leading-[1.1] tracking-[-0.03em]">
              Up to <span className="whitespace-nowrap">50% Off</span>
            </span>
          </h2>
          <div className="mt-8 lg:mt-10">
            <ButtonLink href="/shop?deals=1&sort=discount" variant="light">
              Shop Deals
            </ButtonLink>
          </div>
        </div>
        <Sparkle className="absolute left-[33%] top-[74%] w-6 animate-twinkle max-md:left-[8%] lg:w-8" />
        <Sparkle className="absolute bottom-[10%] left-[44%] w-5 animate-twinkle [animation-delay:-1.4s] max-md:left-[86%]" />
        <Sparkle className="absolute left-[40%] top-[14%] w-3.5 animate-twinkle [animation-delay:-2.2s]" />
      </div>
    </section>
  );
}
