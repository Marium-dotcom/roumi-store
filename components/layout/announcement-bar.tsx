import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { announcements } from "@/data/site";

const icons = [Truck, RotateCcw, ShieldCheck];

/** All three messages side by side from tablet up; one at a time on phones. */
export function AnnouncementBar() {
  return (
    <div className="bg-deep text-white">
      <ul className="shell relative flex h-10 items-center justify-between text-[0.8125rem] font-medium max-md:*:absolute max-md:*:inset-0 max-md:*:justify-center lg:justify-center lg:gap-20">
        {announcements.map((text, index) => {
          const Icon = icons[index];
          return (
            <li
              key={text}
              className="flex items-center gap-2 max-md:animate-announce max-md:opacity-0 motion-reduce:first:opacity-100"
              style={{ animationDelay: `${index * 4}s` }}
            >
              <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
              {text}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
