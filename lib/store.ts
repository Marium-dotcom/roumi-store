"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY } from "@/lib/product-rules";
import { findBagItem, type BagItem } from "@/lib/products";
import type { ProductSummary } from "@/types/product";

export type Panel = "menu" | "search" | "cart";

interface StoreState {
  /** Bag item key to quantity. See bagItem() for the key. */
  cart: Record<string, number>;
  /** Product ids. */
  wishlist: string[];
  panel: Panel | null;
  toast: { id: number; message: string } | null;
  /** Everything in the store, newest first. The bag, wishlist and search look products up here. */
  products: ProductSummary[];
  catalog: "loading" | "ready" | "failed";
}

const STORAGE_KEY = "roumi-store";

const initialState: StoreState = { cart: {}, wishlist: [], panel: null, toast: null, products: [], catalog: "loading" };

let state = initialState;
let hydrated = false;
const listeners = new Set<() => void>();

function setState(patch: Partial<StoreState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

/** Reads the saved bag and wishlist, ignoring anything malformed. */
function readSaved(): Pick<StoreState, "cart" | "wishlist"> {
  const saved: Pick<StoreState, "cart" | "wishlist"> = { cart: {}, wishlist: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    for (const [key, quantity] of Object.entries(raw?.cart ?? {})) {
      if (Number.isInteger(quantity) && Number(quantity) > 0) saved.cart[key] = Math.min(Number(quantity), MAX_QUANTITY);
    }
    if (Array.isArray(raw?.wishlist)) saved.wishlist = raw.wishlist.filter((id: unknown) => typeof id === "string");
  } catch {
    // Storage can be blocked or corrupted: start with an empty bag.
  }
  return saved;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: state.cart, wishlist: state.wishlist }));
  } catch {
    // The bag still works for this visit when storage is unavailable.
  }
}

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  state = { ...state, ...readSaved() };
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY) setState(readSaved());
}

function subscribe(listener: () => void) {
  hydrate();
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Subscribe to part of the store. The selector must return a primitive or a stored reference. */
export function useStore<T>(selector: (state: StoreState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initialState),
  );
}

export const selectCartCount = ({ cart }: StoreState) => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

/**
 * Takes in the current products, or null when they couldn't be loaded. Whatever
 * is no longer sold, or sold out, leaves the bag and wishlist.
 */
export function setCatalog(products: ProductSummary[] | null) {
  hydrate();
  if (!products) {
    if (state.catalog === "loading") setState({ catalog: "failed" });
    return;
  }

  const cart: StoreState["cart"] = {};
  for (const [key, quantity] of Object.entries(state.cart)) {
    const allowed = Math.min(quantity, findBagItem(products, key)?.limit ?? 0);
    if (allowed > 0) cart[key] = allowed;
  }
  const wishlist = state.wishlist.filter((id) => products.some((product) => product.id === id));
  const before = selectCartCount(state);
  setState({ products, catalog: "ready", cart, wishlist });
  save();
  if (selectCartCount(state) < before) showToast("Some items in your bag are no longer available");
}

/** Remembers a product that was added to the store after this visit started. */
function remember(product: ProductSummary) {
  const others = state.products.filter((item) => item.id !== product.id);
  if (others.length === state.products.length) setState({ products: [product, ...others] });
}

let toastId = 0;
export const showToast = (message: string) => setState({ toast: { id: ++toastId, message } });
export const clearToast = () => setState({ toast: null });

export const openPanel = (panel: Panel) => setState({ panel });

/** Pass a panel name to close it only if it is still the one on screen. */
export function closePanel(panel?: Panel) {
  if (!panel || state.panel === panel) setState({ panel: null });
}

export interface BagLine {
  item: BagItem;
  quantity: number;
}

/** What is in the bag, looked up in the current products. */
export function useBag() {
  const cart = useStore((state) => state.cart);
  const products = useStore((state) => state.products);
  const catalog = useStore((state) => state.catalog);
  const lines = Object.entries(cart).flatMap(([key, quantity]): BagLine[] => {
    const item = findBagItem(products, key);
    return item ? [{ item, quantity }] : [];
  });
  /** The bag isn't empty, but its products aren't here yet. */
  const isWaiting = !lines.length && Object.keys(cart).length > 0 && catalog !== "ready";
  return { lines, isWaiting, catalog };
}

/** Empties the bag once its order is placed. */
export function clearCart() {
  setState({ cart: {} });
  save();
}

/** Returns whether the bag now holds that many. */
export function setQuantity({ key, limit }: BagItem, quantity: number): boolean {
  if (quantity > limit) {
    showToast(limit < MAX_QUANTITY ? `We only have ${limit} of these` : `You can add up to ${limit} of each item`);
    return false;
  }
  const cart = { ...state.cart };
  if (quantity <= 0) delete cart[key];
  else cart[key] = quantity;
  setState({ cart });
  save();
  return true;
}

export function addToCart(item: BagItem): boolean {
  remember(item.product);
  const added = setQuantity(item, (state.cart[item.key] ?? 0) + 1);
  if (added) showToast(`${item.product.name} added to your bag`);
  return added;
}

export function toggleWishlist(product: ProductSummary) {
  remember(product);
  const saved = state.wishlist.includes(product.id);
  setState({ wishlist: saved ? state.wishlist.filter((id) => id !== product.id) : [...state.wishlist, product.id] });
  save();
  showToast(saved ? "Removed from your wishlist" : "Saved to your wishlist");
}
