const MAX_SIDE = 1400;
/** Smaller files are sent as they are. */
const SMALL_ENOUGH = 200 * 1024;

/** Runs in the browser. Returns a smaller JPG, or the original when it can't be made smaller. */
async function shrinkImage(file: File): Promise<File> {
  if (file.size <= SMALL_ENOUGH) return file;
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    // JPG has no transparency, so see-through areas become white instead of black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? new File([blob], "picture.jpg", { type: "image/jpeg" }) : file;
  } catch {
    // Not a picture the browser can read. The server explains that to the admin.
    return file;
  }
}

/** Copies a form with its pictures made smaller, so several of them fit in one request. */
export async function shrinkImages(formData: FormData): Promise<FormData> {
  const entries = await Promise.all(
    [...formData].map(async ([name, value]) => [name, value instanceof File ? await shrinkImage(value) : value] as const),
  );
  const result = new FormData();
  for (const [name, value] of entries) result.append(name, value);
  return result;
}

/** Total size of the pictures in a form, in bytes. */
export const imageBytes = (formData: FormData) =>
  [...formData.values()].reduce((total, value) => total + (value instanceof File ? value.size : 0), 0);
