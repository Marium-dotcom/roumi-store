"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Banknote, Smartphone } from "lucide-react";
import { placeOrder } from "@/actions/orders";
import { FormField, FormMessage, SelectField, SubmitButton, TextAreaField } from "@/components/ui/form-parts";
import {
  GOVERNORATES,
  MAX_ADDRESS,
  MAX_CITY,
  MAX_CUSTOMER_NAME,
  MAX_NOTES,
  orderTotals,
  paymentLabels,
  type PaymentMethod,
} from "@/lib/order-rules";
import { formatPrice } from "@/lib/products";
import { shrinkImages } from "@/lib/shrink-images";
import { clearCart, openPanel, type BagLine } from "@/lib/store";
import type { OrderFormState } from "@/types/order";
import { OrderTotals } from "./order-totals";
import { ScreenshotField } from "./screenshot-field";

const payments = [
  { method: "cash", Icon: Banknote, hint: "Pay the courier when your order arrives." },
  {
    method: "instapay",
    Icon: Smartphone,
    hint: "Send the money now and add a screenshot of it.",
  },
] satisfies { method: PaymentMethod; Icon: typeof Banknote; hint: string }[];

/** 32 random characters. Works without https too, unlike crypto.randomUUID(). */
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

export function CheckoutForm({
  lines,
  instapayUsername,
  onPlaced,
}: {
  lines: BagLine[];
  /** Where transfers go. Null while the store hasn't set it. */
  instapayUsername: string | null;
  onPlaced: (token: string) => void;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const attempt = useRef({ content: "", token: "" });
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const totals = orderTotals(lines.map(({ item, quantity }) => ({ price: item.price, quantity })));

  const [state, submit, pending] = useActionState<OrderFormState, FormData>(async (previous, formData) => {
    const next = await placeOrder(previous, await shrinkImages(formData));
    if (next.status === "success") {
      onPlaced(next.token);
      clearCart();
      router.push(`/order/${next.token}`);
    }
    return next;
  }, { status: "idle" });
  const errors = state.status === "error" ? state.errors : undefined;

  useEffect(() => {
    if (state.status === "error") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  return (
    <form
      ref={form}
      noValidate
      // Submitted by hand: React clears a form after its action, which would drop everything typed on an error.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        // A screenshot chosen before switching to cash isn't needed.
        if (method !== "instapay") formData.delete("paymentScreenshot");
        formData.set("bag", JSON.stringify(Object.fromEntries(lines.map(({ item, quantity }) => [item.key, quantity]))));
        formData.set("total", String(totals.total));
        // Trying again with the same details keeps the token, so a lost answer can't lead to two orders.
        const content = JSON.stringify([...formData]);
        if (attempt.current.content !== content) attempt.current = { content, token: newToken() };
        formData.set("token", attempt.current.token);
        startTransition(() => submit(formData));
      }}
      className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16"
    >
      <div className="flex min-w-0 flex-col gap-12">
        <fieldset className="min-w-0">
          <legend className="mb-6 font-serif text-3xl">Delivery</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField name="fullName" label="Full name" autoComplete="name" maxLength={MAX_CUSTOMER_NAME} error={errors?.fullName} />
            <FormField
              name="phone"
              label="Mobile number"
              type="tel"
              autoComplete="tel"
              maxLength={24}
              hint="We’ll call to confirm your order."
              error={errors?.phone}
            />
            <SelectField name="governorate" label="Governorate" error={errors?.governorate}>
              <option value="">Choose one</option>
              {GOVERNORATES.map((governorate) => (
                <option key={governorate}>{governorate}</option>
              ))}
            </SelectField>
            <FormField name="city" label="City or area" autoComplete="address-level2" maxLength={MAX_CITY} error={errors?.city} />
            <div className="sm:col-span-2">
              <TextAreaField
                name="address"
                label="Address"
                rows={3}
                maxLength={MAX_ADDRESS}
                hint="Street, building, floor and apartment. A landmark helps too."
                error={errors?.address}
              />
            </div>
            <div className="sm:col-span-2">
              <TextAreaField name="notes" label="Notes (optional)" rows={2} maxLength={MAX_NOTES} error={errors?.notes} />
            </div>
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-6 font-serif text-3xl">Payment</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {payments.map(({ method: value, Icon, hint }) => (
              <label
                key={value}
                className="flex cursor-pointer gap-4 rounded-3xl border-2 border-line bg-white p-5 outline-offset-2 outline-deep transition-colors hover:border-primary has-checked:border-deep has-checked:bg-blush has-focus-visible:outline-2 has-disabled:cursor-not-allowed has-disabled:opacity-60 has-disabled:hover:border-line"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={method === value}
                  disabled={value === "instapay" && !instapayUsername}
                  onChange={() => setMethod(value)}
                  className="sr-only"
                />
                <Icon aria-hidden="true" className="size-6 shrink-0 text-deep" strokeWidth={1.6} />
                <span>
                  <span className="block font-semibold">{paymentLabels[value]}</span>
                  <span className="mt-1 block text-sm text-secondary-ink">
                    {value === "instapay" && !instapayUsername ? "Not available right now." : hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {instapayUsername && (
            // Only hidden for cash, so switching back and forth keeps the screenshot.
            <div hidden={method !== "instapay"} className="mt-5">
              <p className="mb-5 break-words rounded-3xl bg-blush p-5">
                Send <strong>{formatPrice(totals.total)}</strong> on InstaPay to{" "}
                <strong className="select-all text-deep">{instapayUsername}</strong>, then upload a screenshot of the transfer.
                {totals.deliveryFee === null && " Delivery isn’t included yet. We’ll confirm the fee by phone."}
              </p>
              <ScreenshotField error={errors?.paymentScreenshot} submission={state} />
            </div>
          )}
          <FormMessage>{errors?.paymentMethod}</FormMessage>
        </fieldset>
      </div>

      <section aria-labelledby="summary" className="rounded-[2rem] bg-blush p-6 sm:p-8 lg:sticky lg:top-28">
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 id="summary" className="font-serif text-3xl">
            Your order
          </h2>
          <button
            type="button"
            onClick={() => openPanel("cart")}
            className="min-h-11 font-semibold text-deep underline decoration-primary/40 underline-offset-4 hover:decoration-deep"
          >
            Edit bag
          </button>
        </div>
        <ul className="mb-5">
          {lines.map(({ item, quantity }) => (
            <li key={item.key} className="flex items-center gap-4 py-3">
              <span className="relative isolate h-18 w-14 shrink-0 overflow-hidden rounded-xl bg-soft">
                <Image src={item.imageUrl} alt="" fill sizes="56px" className="object-cover mix-blend-multiply" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-medium leading-snug">{item.product.name}</span>
                <span className="block break-words text-sm text-secondary-ink">
                  {item.color?.name && `${item.color.name}, `}
                  {quantity} × {formatPrice(item.price)}
                </span>
              </span>
              <span className="font-semibold tabular-nums">{formatPrice(item.price * quantity)}</span>
            </li>
          ))}
        </ul>
        <OrderTotals {...totals} />
        <div className="mt-6 flex flex-col gap-3">
          <FormMessage>
            {pending || state.status !== "error" ? null : (state.message ?? "Please check the details marked above.")}
          </FormMessage>
          <SubmitButton pending={pending}>{pending ? "Placing your order…" : "Place order"}</SubmitButton>
        </div>
      </section>
    </form>
  );
}
