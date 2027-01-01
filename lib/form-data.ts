/** A text field from a submitted form, or "" when it is missing or is a file. */
export function readText(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}
