import Image from "next/image";
import { SocialIcon } from "@/components/brand/social-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { gallery, socials } from "@/data/site";

const instagram = socials[0];

export function SocialGallery() {
  return (
    <section aria-labelledby="gallery" className="shell pb-16 lg:pb-28">
      <SectionHeading
        id="gallery"
        title="Pretty in your feed"
        text="Tag us in your Roumi moments."
        action={
          <a
            href={instagram.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-line px-6 font-semibold text-deep transition-colors hover:border-deep"
          >
            <SocialIcon name="Instagram" className="size-5" />
            Follow on Instagram
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {gallery.map(({ image, alt }, index) => (
          <li
            key={image}
            className={`group/photo relative aspect-square overflow-hidden bg-soft ${index % 2 ? "rounded-full" : "rounded-[1.75rem]"}`}
          >
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 210px, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover/photo:scale-110"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
