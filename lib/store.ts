"use client";

import { useSyncExternalStore } from "react";
import { getProduct } from "@/data/catalog";

export type Panel = "menu" | "search" | "cart" | "product";

interface StoreState {
  /** Product id to quantity. */
  cart: Record<string, number>;
  wishlist: string[];
  panel: Panel | null;
  /** Product shown in the quick view. */
  activeProductId: string | null;
  toast: { id: number; message: string } | null;
}

const STORAGE_KEY = "roumi-store";
const MAX_QUANTITY = 10;

const initialState: StoreState = { cart: {}, wishlist: [], panel: null, activeProductId: null, toast: null };

let state = initialState;
let hydrated = false;
const listeners = new Set<() => void>();

function setState(patch: Partial<StoreState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

/** Reads the saved bag and wishlist, ignoring anything malformed or no longer sold. */
function readSaved(): Pick<StoreState, "cart" | "wishlist"> {
  const saved: Pick<StoreState, "cart" | "wishlist"> = { cart: {}, wishlist: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    for (const [id, quantity] of Object.entries(raw?.cart ?? {})) {
      if (getProduct(id) && Number.isInteger(quantity) && Number(quantity) > 0) {
        saved.cart[id] = Math.min(Number(quantity), MAX_QUANTITY);
      }
    }
    if (Array.isArray(raw?.wishlist)) {
      saved.wishlist = raw.wishlist.filter((id: unknown) => typeof id === "string" && getProduct(id));
    }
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

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY) setState(readSaved());
}

function subscribe(listener: () => void) {
  if (!hydrated) {
    hydrated = true;
    state = { ...state, ...readSaved() };
  }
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

let toastId = 0;
export const showToast = (message: string) => setState({ toast: { id: ++toastId, message } });
export const clearToast = () => setState({ toast: null });

export const openPanel = (panel: Panel) => setState({ panel });
export const openProduct = (id: string) => setState({ panel: "product", activeProductId: id });

/** Pass a panel name to close it only if it is still the one on screen. */
export function closePanel(panel?: Panel) {
  if (!panel || state.panel === panel) setState({ panel: null });
}

export function setQuantity(id: string, quantity: number) {
  const cart = { ...state.cart };
  if (quantity <= 0) delete cart[id];
  else cart[id] = Math.min(quantity, MAX_QUANTITY);
  setState({ cart });
  save();
}

export function addToCart(id: string) {
  const current = state.cart[id] ?? 0;
  if (current >= MAX_QUANTITY) {
    showToast(`You can add up to ${MAX_QUANTITY} of each item`);
    return;
  }
  setQuantity(id, current + 1);
  showToast(`${getProduct(id)?.name ?? "Item"} added to your bag`);
}

export function toggleWishlist(id: string) {
  const saved = state.wishlist.includes(id);
  setState({ wishlist: saved ? state.wishlist.filter((item) => item !== id) : [...state.wishlist, id] });
  save();
  showToast(saved ? "Removed from your wishlist" : "Saved to your wishlist");
}
