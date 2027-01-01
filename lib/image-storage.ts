import "server-only";

import { UTApi } from "uploadthing/server";

export interface StoredImage {
  url: string;
  key: string;
}

/** Reads the file's own signature, because the type a browser sends can be faked. */
async function detectImageType(file: File): Promise<{ type: string; extension: string } | null> {
  const bytes = Buffer.from(await file.slice(0, 12).arrayBuffer());
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { type: "image/jpeg", extension: "jpg" };
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { type: "image/png", extension: "png" };
  }
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return { type: "image/webp", extension: "webp" };
  }
  return null;
}

export const isSupportedImage = async (file: File) => (await detectImageType(file)) !== null;

/** Uploads to UploadThing. Returns null when the file isn't a JPG, PNG or WebP. */
export async function uploadImage(file: File, name: string): Promise<StoredImage | null> {
  const detected = await detectImageType(file);
  if (!detected) return null;
  const upload = await new UTApi().uploadFiles(new File([file], `${name}.${detected.extension}`, { type: detected.type }));
  if (upload.error) throw new Error(`Image upload failed: ${upload.error.message}`);
  return { url: upload.data.ufsUrl, key: upload.data.key };
}

export async function deleteImage(key: string) {
  await new UTApi().deleteFiles(key);
}

/** A leftover picture is harmless, so failing to delete one never fails the whole action. */
export async function discardImage(key: string) {
  await deleteImage(key).catch((error) => console.error("Could not delete an unused image:", error));
}
