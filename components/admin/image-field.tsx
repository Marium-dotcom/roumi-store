"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { IMAGE_HELP, IMAGE_TYPES } from "@/lib/image-rules";
import { useChosenImage } from "./use-chosen-image";

/** A picture picker with an instant preview. Remount it with a new key to clear it. */
export function ImageField({
  name,
  label,
  error,
  submission,
  currentUrl,
  shape = "aspect-[4/3]",
}: {
  name: string;
  label: string;
  error?: string;
  /** Changes with every submit, so an old error goes away once another file is chosen. */
  submission: unknown;
  /** The saved picture, shown until another one is chosen. */
  currentUrl?: string;
  /** Aspect ratio class, close to how the store shows the picture. */
  shape?: string;
}) {
  const { input, preview, problem, choose } = useChosenImage();
  const [answered, setAnswered] = useState<unknown>(null);
  const message = problem || (answered === submission ? "" : error);

  return (
    <div>
      <p id={`${name}-label`} className="mb-2 font-medium">
        {label}
      </p>
      <label
        className={`group/image relative flex ${shape} cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed bg-blush text-center outline-offset-3 outline-deep transition-colors hover:border-primary has-focus-visible:outline-2 ${message ? "border-deep" : "border-line"}`}
      >
        <input
          ref={input}
          type="file"
          name={name}
          accept={IMAGE_TYPES.join(",")}
          onChange={(event) => {
            setAnswered(submission);
            choose(event);
          }}
          aria-labelledby={`${name}-label`}
          aria-describedby={`${name}-note`}
          aria-invalid={Boolean(message)}
          className="sr-only"
        />
        {preview || currentUrl ? (
          <>
            {preview ? (
              // A local file that hasn't been uploaded, so next/image can't optimise it.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Chosen picture" className="absolute inset-0 size-full object-cover" />
            ) : (
              currentUrl && <Image src={currentUrl} alt="Current picture" fill sizes="384px" className="object-cover" />
            )}
            <span className="absolute bottom-3 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-deep shadow-petal">
              Change picture
            </span>
          </>
        ) : (
          <>
            <ImagePlus aria-hidden="true" className="size-8 text-deep" strokeWidth={1.5} />
            <span className="mt-3 font-semibold text-deep">Choose a picture</span>
          </>
        )}
      </label>
      <p
        id={`${name}-note`}
        role={message ? "alert" : undefined}
        className={`mt-2 text-sm ${message ? "font-medium text-deep" : "text-secondary-ink"}`}
      >
        {message || IMAGE_HELP}
      </p>
    </div>
  );
}
