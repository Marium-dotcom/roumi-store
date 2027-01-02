import Image from "next/image";
import { Playfair_Display, Quicksand } from "next/font/google";
import { Sparkle } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";

const elegant = Playfair_Display({ subsets: ["latin"], style: "italic" });
const rounded = Quicksand({ subsets: ["latin"] });

/** The picture's edges are masked so its water melts into the section, which has the same colors. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-linear-to-b from-[#adc6e6] via-[#fdf9fd] via-60% to-white md:bg-linear-to-r md:from-white md:via-[#fefafd] md:via-35% md:to-[#c6d0ee] md:to-75%">
      <div className="hero-photo relative aspect-4/3 w-full md:absolute md:inset-y-0 md:right-[max(0px,calc(50%-50rem))] md:aspect-auto md:w-[min(66vw,61.33rem)]">
        <Image
          src="/images/editorial/hero-mermaid-pink.jpg"
          alt="Illustration of a mermaid with long pink hair, pearls and a pink flower"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1500px) 981px, (min-width: 768px) 80vw, 100vw"
          className="object-cover md:object-[30%_35%]"
        />
      </div>

      <div className="shell relative text-ink md:flex md:min-h-[34rem] md:items-center lg:min-h-[min(46rem,calc(100svh-8.25rem))]">
        <div className="animate-rise flex flex-col items-center pb-14 text-center md:w-[42%] md:items-start md:py-12 md:text-left">
          <h1
            id="hero-title"
            className={`${elegant.className} text-[clamp(3rem,13vw,4.75rem)] font-semibold leading-[1.1] md:text-[clamp(3.25rem,6.6vw,6.25rem)]`}
          >
            Shine like
            <br />
            <span className="text-deep">a mermaid</span>
          </h1>
          <p
            className={`${rounded.className} mb-5 mt-3 max-w-[21rem] text-base font-semibold md:mb-7 md:text-lg leading-relaxed md:mt-5 md:max-w-72 lg:mb-10 lg:mt-7 lg:max-w-sm lg:text-xl`}
          >
            Dreamy makeup and little treasures for main character days.
          </p>
          <ButtonLink href="/shop">Shop Now</ButtonLink>
        </div>
      </div>

      <Sparkle className="absolute left-[6%] top-[9%] w-5 animate-twinkle text-primary lg:left-[47%] lg:top-[14%] lg:w-9" />
      <Sparkle className="absolute right-[5%] top-[5%] w-4 animate-twinkle text-white [animation-delay:-1.2s] lg:right-[3%] lg:top-[12%] lg:w-7" />
      <Sparkle className="absolute right-[44%] top-[6%] w-3 animate-twinkle text-primary [animation-delay:-2.4s] lg:right-[62%] lg:top-[9%] lg:w-4" />
      <Sparkle className="absolute bottom-[12%] left-[10%] w-4 max-md:hidden animate-twinkle text-white [animation-delay:-0.6s] lg:left-[43%] lg:w-6" />
      <div aria-hidden="true" className="scallop-top absolute inset-x-0 bottom-0 text-white" />
    </section>
  );
}
