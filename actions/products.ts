"use server";

import { updateTag } from "next/cache";
import { isRecordId, readImage, readText } from "@/lib/form-data";
import { IMAGE_HELP, MAX_IMAGE_BYTES } from "@/lib/image-rules";
import { deleteProduct, saveProduct, type ColorInput, type SaveProductResult } from "@/lib/product-records";
import { MAX_COLOR_NAME, MAX_COLORS, MAX_DESCRIPTION, MAX_PRODUCT_NAME, parsePrice, parseStock, PRODUCTS_TAG } from "@/lib/product-rules";
import { requireAdmin } from "@/lib/session";
import type { ProductFormState } from "@/types/product";

const problems: Record<Exclude<SaveProductResult, "saved">, Omit<ProductFormState, "status">> = {
  "bad-category": { errors: { category: "This category no longer exists. Choose another one." } },
  "bad-image": { errors: { image: `We can’t read that picture. Use ${IMAGE_HELP}` } },
  "bad-color-image": { errors: { colors: `We can’t read one of the color pictures. Use ${IMAGE_HELP}` } },
  "not-found": { message: "This product no longer exists. Refresh the page to see the latest list." },
};

/**
 * Each row of the form sends every one of its fields, so the same position always
 * belongs to the same color. Returns an explanation instead when something is wrong.
 */
function readColors(formData: FormData, productPrice: number | null): ColorInput[] | string {
  const column = (field: string) => formData.getAll(field).map((value) => (typeof value === "string" ? value.trim() : ""));
  const names = column("colorName").map((name) => name.replace(/\s+/g, " "));
  const [ids, hexes, prices, originalPrices, stocks, descriptions] = [
    "colorId",
    "colorHex",
    "colorPrice",
    "colorOriginalPrice",
    "colorStock",
    "colorDescription",
  ].map(column);
  const images = formData.getAll("colorImage");

  if (names.length > MAX_COLORS) return `Use ${MAX_COLORS} colors or fewer.`;

  const colors: ColorInput[] = [];
  for (const [index, ownName] of names.entries()) {
    // Left empty, it uses the product's name.
    const name = ownName || `Color ${index + 1}`;
    const hex = hexes[index]?.toLowerCase() ?? "";
    const price = prices[index] ? parsePrice(prices[index]) : null;
    const originalPrice = originalPrices[index] ? parsePrice(originalPrices[index]) : null;
    const stock = parseStock(stocks[index] ?? "");
    const description = descriptions[index] ?? "";
    const image = images[index];
    const file = image instanceof File && image.size > 0 ? image : null;
    const currentPrice = price ?? productPrice;

    if (ownName.length > MAX_COLOR_NAME) return `Use ${MAX_COLOR_NAME} characters or fewer for each name.`;
    if (ownName && colors.some((color) => color.name.toLowerCase() === ownName.toLowerCase())) {
      return `${name} is there twice. Give each color its own name.`;
    }
    if (!/^#[0-9a-f]{6}$/.test(hex)) return `${name}: choose a shade.`;
    if (prices[index] && price === null) return `${name}: enter a price, such as 199, or leave it empty.`;
    if (originalPrices[index] && originalPrice === null) return `${name}: enter a price before discount, or leave it empty.`;
    if (originalPrice !== null && currentPrice !== null && originalPrice <= currentPrice) {
      return `${name}: the price before discount should be higher than the price.`;
    }
    if (stock === null) return `${name}: enter how many you have, or 0 if it’s sold out.`;
    if (description.length > MAX_DESCRIPTION) return `${name}: use ${MAX_DESCRIPTION} characters or fewer in the description.`;
    if (file && file.size > MAX_IMAGE_BYTES) return `${name}: that picture is too large. Use ${IMAGE_HELP}`;

    colors.push({ id: isRecordId(ids[index]) ? ids[index] : null, name: ownName, hex, price, originalPrice, stock, description, image: file });
  }
  return colors;
}

/** Creates a product, or updates an existing one when the form sends its id. */
export async function submitProduct(_previous: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const id = readText(formData, "id") || null;
  const name = readText(formData, "name").trim().replace(/\s+/g, " ");
  const categoryId = readText(formData, "category");
  const description = readText(formData, "description").trim();
  const price = parsePrice(readText(formData, "price"));
  const originalText = readText(formData, "originalPrice").trim();
  const originalPrice = originalText ? parsePrice(originalText) : null;
  const image = readImage(formData, "image");
  const colors = readColors(formData, price);
  // With colors, each of them has its own stock instead.
  const hasColors = formData.has("colorName");
  const stock = hasColors ? null : parseStock(readText(formData, "stock"));

  if (id && !isRecordId(id)) return { status: "error", ...problems["not-found"] };

  const errors: ProductFormState["errors"] = {};
  if (!name) errors.name = "Enter a name.";
  else if (name.length > MAX_PRODUCT_NAME) errors.name = `Use ${MAX_PRODUCT_NAME} characters or fewer.`;
  if (!isRecordId(categoryId)) errors.category = "Choose a category.";
  if (price === null) errors.price = "Enter a price, such as 199 or 199.50.";
  if (originalText && originalPrice === null) errors.originalPrice = "Enter a price, such as 250, or leave it empty.";
  else if (price !== null && originalPrice !== null && originalPrice <= price) {
    errors.originalPrice = "This should be higher than the price. Leave it empty if there’s no discount.";
  }
  if (description.length > MAX_DESCRIPTION) errors.description = `Use ${MAX_DESCRIPTION} characters or fewer.`;
  if (!hasColors && stock === null) errors.stock = "Enter how many you have, or 0 if it’s sold out.";
  if (typeof colors === "string") errors.colors = colors;
  if (!image && !id) errors.image = "Choose a picture.";
  else if (image && image.size > MAX_IMAGE_BYTES) errors.image = `That picture is too large. Use ${IMAGE_HELP}`;
  if (price === null || typeof colors === "string" || Object.keys(errors).length) return { status: "error", errors };

  try {
    const result = await saveProduct(
      id,
      {
        name,
        categoryId,
        price,
        originalPrice,
        description,
        stock,
        colors,
        isBestseller: formData.get("isBestseller") === "on",
        isNewlyAdded: formData.get("isNewlyAdded") === "on",
      },
      image,
    );
    if (result !== "saved") return { status: "error", ...problems[result] };
  } catch (error) {
    console.error("Saving a product failed:", error);
    return { status: "error", message: "We couldn’t save the product. Please try again in a moment." };
  }

  updateTag(PRODUCTS_TAG);
  return { status: "success", message: `${name} is saved.` };
}

/** Returns an explanation when the product can't be deleted. */
export async function removeProduct(id: string): Promise<string | null> {
  await requireAdmin();
  if (!isRecordId(id)) return "This product can’t be found.";

  try {
    await deleteProduct(id);
  } catch (error) {
    console.error("Deleting a product failed:", error);
    return "We couldn’t delete it. Please try again in a moment.";
  }

  updateTag(PRODUCTS_TAG);
  return null;
}
