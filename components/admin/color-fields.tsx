"use client";

import Image from "next/image";
import { useRef } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import { IMAGE_TYPES } from "@/lib/image-rules";
import { MAX_COLOR_NAME, MAX_COLORS, MAX_DESCRIPTION } from "@/lib/product-rules";
import { useChosenImage } from "./use-chosen-image";

export interface ColorDraft {
  /** Identifies the row while editing. */
  key: string;
  /** Empty until the color has been saved. */
  id: string;
  name: string;
  hex: string;
  imageUrl: string | null;
  price: string;
  originalPrice: string;
  stock: string;
  description: string;
}

/**
 * The colors a product comes in. Each row sends every one of its fields once,
 * so the server can match them up by position.
 */
export function ColorFields({
  colors,
  productName,
  productPrice,
  error,
  onChange,
}: {
  colors: ColorDraft[];
  /** Shown where a color has no name of its own. */
  productName: string;
  /** Shown where a color has no price of its own. */
  productPrice: string;
  error?: string;
  onChange: (colors: ColorDraft[]) => void;
}) {
  const added = useRef(0);
  const addButton = useRef<HTMLButtonElement>(null);

  function add() {
    added.current += 1;
    const blank = { id: "", name: "", hex: "#e83e83", imageUrl: null, price: "", originalPrice: "", stock: "", description: "" };
    onChange([...colors, { ...blank, key: `new-${added.current}` }]);
  }

  return (
    <fieldset aria-describedby="colors-note" className="min-w-0">
      <legend className="font-medium">Colors</legend>
      <p id="colors-note" className="mb-4 mt-1 text-sm text-secondary-ink">
        For one product in several shades, such as a lipstick. A color uses the product’s name, picture, price
        and description unless you give it its own. Leave this empty if there’s only one.
      </p>
      {colors.length > 0 && (
        <ul className="mb-4 flex flex-col gap-3">
          {colors.map((color, index) => (
            <ColorRow
              key={color.key}
              color={color}
              position={index + 1}
              productName={productName}
              productPrice={productPrice}
              onChange={(patch) => onChange(colors.map((item) => (item === color ? { ...item, ...patch } : item)))}
              onRemove={() => {
                onChange(colors.filter((item) => item !== color));
                addButton.current?.focus();
              }}
            />
          ))}
        </ul>
      )}
      <p role="alert" className="mb-4 text-sm font-medium text-deep empty:hidden">
        {error}
      </p>
      {/* Not disabled at the limit, so it can still take focus when a row goes away. */}
      <button
        ref={addButton}
        type="button"
        aria-disabled={colors.length >= MAX_COLORS}
        onClick={() => colors.length < MAX_COLORS && add()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-deep px-5 text-sm font-semibold text-deep transition-colors hover:bg-deep hover:text-white aria-disabled:opacity-50"
      >
        <Plus aria-hidden="true" className="size-4" />
        {colors.length ? "Add another color" : "Add a color"}
      </button>
    </fieldset>
  );
}

function ColorRow({
  color,
  position,
  productName,
  productPrice,
  onChange,
  onRemove,
}: {
  color: ColorDraft;
  position: number;
  productName: string;
  productPrice: string;
  onChange: (patch: Partial<ColorDraft>) => void;
  onRemove: () => void;
}) {
  const { input, preview, problem, choose } = useChosenImage();
  const title = color.name.trim() || `color ${position}`;

  return (
    <li className="rounded-3xl border border-line p-3">
      <input type="hidden" name="colorId" value={color.id} />
      <div className="flex items-center gap-2 sm:gap-3">
        <label className="relative grid size-14 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-blush outline-offset-2 outline-deep transition-colors hover:border-primary has-focus-visible:outline-2">
          <input
            ref={input}
            type="file"
            name="colorImage"
            accept={IMAGE_TYPES.join(",")}
            onChange={choose}
            aria-label={`Picture of ${title}, optional`}
            aria-describedby={problem ? `${color.key}-problem` : undefined}
            className="sr-only"
          />
          {preview ? (
            // A local file that hasn't been uploaded, so next/image can't optimise it.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
          ) : color.imageUrl ? (
            <Image src={color.imageUrl} alt="" fill sizes="56px" className="object-cover" />
          ) : (
            <ImagePlus aria-hidden="true" className="size-5 text-deep" strokeWidth={1.5} />
          )}
        </label>
        <input
          type="color"
          name="colorHex"
          aria-label={`Shade of ${title}`}
          value={color.hex}
          onChange={(event) => onChange({ hex: event.target.value })}
          className="size-11 shrink-0 cursor-pointer appearance-none rounded-full border border-line bg-white p-1 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
        />
        <input
          name="colorName"
          aria-label={`Name of color ${position}, optional`}
          autoFocus={!color.id}
          autoComplete="off"
          maxLength={MAX_COLOR_NAME}
          placeholder={productName.trim() || "Same as the product"}
          value={color.name}
          onChange={(event) => onChange({ name: event.target.value })}
          className="h-11 w-full min-w-0 flex-1 rounded-full border border-line bg-white px-4 transition-colors placeholder:text-secondary-ink hover:border-primary"
        />
        <button
          type="button"
          aria-label={`Remove ${title}`}
          onClick={onRemove}
          className="grid size-11 shrink-0 place-items-center rounded-full text-deep transition-colors hover:bg-soft"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.7} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SmallField
          name="colorPrice"
          label="Price (EGP)"
          of={title}
          placeholder={productPrice}
          value={color.price}
          onChange={(price) => onChange({ price })}
        />
        <SmallField
          name="colorOriginalPrice"
          label="Before discount"
          of={title}
          value={color.originalPrice}
          onChange={(originalPrice) => onChange({ originalPrice })}
        />
        <SmallField name="colorStock" label="In stock" of={title} required value={color.stock} onChange={(stock) => onChange({ stock })} />
        <label className="col-span-full block">
          <span className="mb-1 block px-1 text-sm font-medium">
            Description <span className="sr-only">of {title}</span>
          </span>
          <textarea
            name="colorDescription"
            rows={2}
            maxLength={MAX_DESCRIPTION}
            placeholder="Same as the product"
            value={color.description}
            onChange={(event) => onChange({ description: event.target.value })}
            className="block w-full rounded-2xl border border-line bg-white px-4 py-2.5 transition-colors placeholder:text-secondary-ink hover:border-primary"
          />
        </label>
      </div>
      {problem && (
        <p id={`${color.key}-problem`} role="alert" className="mt-2 px-1 text-sm font-medium text-deep">
          {problem}
        </p>
      )}
    </li>
  );
}

function SmallField({
  label,
  of,
  onChange,
  ...input
}: {
  label: string;
  /** The color it belongs to, for screen readers. */
  of: string;
  onChange: (value: string) => void;
} & Pick<React.ComponentProps<"input">, "name" | "value" | "placeholder" | "required">) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block px-1 text-sm font-medium">
        {label} <span className="sr-only">of {of}</span>
      </span>
      <input
        {...input}
        inputMode="decimal"
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-full border border-line bg-white px-4 transition-colors placeholder:text-secondary-ink hover:border-primary"
      />
    </label>
  );
}
