/** A text field from a submitted form, or "" when it is missing or is a file. */
export function readText(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

/** The chosen picture, or null when the field was left empty. */
export function readImage(formData: FormData, field: string): File | null {
  const value = formData.get(field);
  return value instanceof File && value.size > 0 ? value : null;
}

/** Whether a value from the browser, which can be anything, looks like a database id. */
export const isRecordId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{24}$/.test(value);
