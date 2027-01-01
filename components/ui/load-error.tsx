"use client";

import { EmptyState } from "@/components/ui/empty-state";

/** Error page for anything that depends on the database. */
export function LoadError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="shell py-16 lg:py-28">
      <h1 className="sr-only">Something went wrong</h1>
      <EmptyState title="This page didn’t load" text="Something went wrong on our side. Please try again in a moment.">
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-12 rounded-full bg-deep px-7 font-semibold text-white transition-colors hover:bg-ink"
        >
          Try again
        </button>
      </EmptyState>
    </section>
  );
}
