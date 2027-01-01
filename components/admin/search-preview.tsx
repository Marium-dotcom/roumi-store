"use client";

import Image from "next/image";
import { useState } from "react";
import { siteDomain } from "@/data/site";
import { categoryMetaTitle, SITE_NAME } from "@/lib/category-rules";

const views = ["Desktop", "Mobile"] as const;

/**
 * Mimics a Google result: same fonts, sizes, colours and widths, so long text
 * is cut off roughly where Google would cut it.
 */
export function SearchPreview({
  name,
  path,
  metaTitle,
  metaDescription,
}: {
  name: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
}) {
  const [view, setView] = useState<(typeof views)[number]>("Desktop");
  const mobile = view === "Mobile";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h4 className="font-medium">Search preview</h4>
        <div role="group" aria-label="Preview size" className="flex rounded-full bg-blush p-1">
          {views.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className="min-h-10 rounded-full px-4 text-sm font-medium transition-colors aria-pressed:bg-white aria-pressed:text-deep aria-pressed:shadow-petal"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto rounded-3xl border border-line bg-white p-5" tabIndex={0} role="group" aria-label="Search result">
        <div className={`font-[Arial,sans-serif] ${mobile ? "max-w-[22.5rem]" : "w-[600px]"}`}>
          <div className="flex items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-[#dadce0] bg-white">
              <Image src="/icon.svg" alt="" width={18} height={18} unoptimized />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm text-[#202124]">{SITE_NAME}</span>
              <span className="block truncate text-xs text-[#4d5156]">
                https://{siteDomain} › {path.replaceAll("/", " › ") || "category-name"}
              </span>
            </span>
          </div>
          <p dir="auto" className={`mt-2 text-xl leading-[1.3] text-[#1a0dab] ${mobile ? "line-clamp-2" : "truncate"}`}>
            {categoryMetaTitle(name || "Category name", metaTitle)}
          </p>
          <p dir="auto" className={`mt-1 text-sm leading-[1.58] text-[#4d5156] ${mobile ? "line-clamp-3" : "line-clamp-2"}`}>
            {metaDescription.trim() || <i>No description yet. Google will pick some text from the page.</i>}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-secondary-ink">
        A close guide, not a promise: Google sometimes rewrites titles and descriptions.
      </p>
    </div>
  );
}
