"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { useChosenImage } from "@/components/admin/use-chosen-image";
import { IMAGE_HELP, IMAGE_TYPES } from "@/lib/image-rules";

const NAME = "paymentScreenshot";

/** Where customers add the picture of their InstaPay transfer. */
export function ScreenshotField({
  error,
  submission,
}: {
  error?: string;
  /** Changes with every submit, so an old error goes away once another file is chosen. */
  submission: unknown;
}) {
  const { input, preview, problem, choose } = useChosenImage();
  const [answered, setAnswered] = useState<unknown>(null);
  const message = problem || (answered === submission ? "" : error);

  return (
    <div>
      <p id={`${NAME}-label`} className="mb-2 font-medium">
        Screenshot of your transfer
      </p>
      <label
        className={`relative flex min-h-32 cursor-pointer items-center gap-5 rounded-3xl border-2 border-dashed p-5 outline-offset-2 outline-deep transition-colors hover:border-primary has-focus-visible:outline-2 ${message ? "border-deep" : "border-line"}`}
      >
        <input
          ref={input}
          type="file"
          name={NAME}
          accept={IMAGE_TYPES.join(",")}
          onChange={(event) => {
            setAnswered(submission);
            choose(event);
          }}
          aria-labelledby={`${NAME}-label`}
          aria-describedby={`${NAME}-note`}
          aria-invalid={Boolean(message)}
          className="sr-only"
        />
        {preview ? (
          // A local file that hasn't been uploaded, so next/image can't optimise it.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Your chosen screenshot" className="h-40 w-24 shrink-0 rounded-xl bg-blush object-contain" />
        ) : (
          <ImagePlus aria-hidden="true" className="size-8 shrink-0 text-deep" strokeWidth={1.5} />
        )}
        <span className="font-semibold text-deep">{preview ? "Change screenshot" : "Upload screenshot"}</span>
      </label>
      <p
        id={`${NAME}-note`}
        role={message ? "alert" : undefined}
        className={`mt-2 px-5 text-sm ${message ? "font-medium text-deep" : "text-secondary-ink"}`}
      >
        {message || IMAGE_HELP}
      </p>
    </div>
  );
}
