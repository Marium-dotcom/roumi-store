"use client";

import { useEffect, useRef, useState } from "react";
import { IMAGE_HELP, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/image-rules";

/** Checks a file as soon as it is picked and makes a preview of it. */
export function useChosenImage() {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState("");

  // Free the previous preview when it is replaced or the form goes away.
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setProblem("");
    setPreview(null);
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
      setProblem(`That file won’t work. Use ${IMAGE_HELP}`);
      if (input.current) input.current.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return { input, preview, problem, choose };
}
