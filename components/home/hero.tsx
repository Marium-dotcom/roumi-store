import Image from "next/image";
import { Sparkle } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";

/** The photo's edges are masked so its backdrop melts into the section colour. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-hero">
      <div className="hero-photo relative aspect-[4/3.35] w-full md:absolute md:inset-y-0 md:right-[max(-3rem,calc(50%-50rem))] md:aspect-auto md:w-[clamp(30rem,62vw,58rem)]">
        <Image
          src="/images/editorial/hero-set.jpg"
          alt="Pink handbag styled with an eyeshadow palette, lipstick, nail polish and glass vase of pink flowers"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1500px) 928px, (min-width: 768px) 62vw, 100vw"
          className="object-cover object-[50%_55%] md:object-[50%_53%]"
        />
      </div>

      <div className="shell relative text-ink md:flex md:min-h-[34rem] md:items-center lg:min-h-[min(46rem,calc(100svh-8.25rem))]">
        <div className="animate-rise pb-14 pt-3 max-md:text-center md:max-w-[38rem] md:py-20">
          <h1
            id="hero-title"
            className="font-serif text-[clamp(3.25rem,14.5vw,5.5rem)] leading-[0.94] tracking-[-0.03em] md:text-[clamp(3.75rem,7.6vw,7.25rem)]"
          >
            Accessories
            <br />
            <span className="font-normal italic text-primary">&amp;</span> Makeup
          </h1>
          <p className="mx-auto mb-6 mt-4 max-w-[21rem] text-lg leading-relaxed md:mx-0 md:mt-6 md:max-w-72 lg:mb-10 lg:mt-8 lg:max-w-sm lg:text-xl">
            Your favorite accessories and beauty essentials, all in one place.
          </p>
          <ButtonLink href="/shop">Shop Now</ButtonLink>
        </div>
      </div>

      <Sparkle className="absolute left-[6%] top-[9%] w-5 animate-twinkle text-primary lg:left-[47%] lg:top-[14%] lg:w-9" />
      <Sparkle className="absolute right-[8%] top-[24%] w-4 animate-twinkle text-white [animation-delay:-1.2s] lg:right-[36%] lg:top-[34%] lg:w-7" />
      <Sparkle className="absolute right-[44%] top-[6%] w-3 animate-twinkle text-primary [animation-delay:-2.4s] lg:right-[31%] lg:top-[18%] lg:w-4" />
      <Sparkle className="absolute bottom-[12%] left-[10%] w-4 animate-twinkle text-white [animation-delay:-0.6s] lg:left-[43%] lg:w-6" />
      <div aria-hidden="true" className="scallop-top absolute inset-x-0 bottom-0 text-white" />
    </section>
  );
}
