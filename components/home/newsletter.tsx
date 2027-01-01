"use client";

import { useRef, useState } from "react";
import { Bow, Sparkle } from "@/components/brand/decor";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError(value ? "That email doesn’t look right. Try name@example.com." : "Enter your email to join.");
      input.current?.focus();
      return;
    }
    setError("");
    // TODO: send `value` to the newsletter provider before confirming.
    setDone(true);
  }

  return (
    <section aria-labelledby="newsletter" className="relative bg-soft">
      <div aria-hidden="true" className="scallop-bottom absolute inset-x-0 top-0 text-white" />
      <div className="shell relative flex flex-col items-center py-20 text-center lg:py-28">
        <Sparkle className="absolute left-[12%] top-[30%] w-7 animate-twinkle text-primary max-md:hidden" />
        <Sparkle className="absolute right-[14%] top-[52%] w-9 animate-twinkle text-white [animation-delay:-1.5s] max-md:hidden" />
        <Bow className="w-16 animate-float text-primary" />
        <h2 id="newsletter" className="mt-5 max-w-2xl font-serif text-[2.35rem] leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          First to know, first to glow
        </h2>
        <p className="mb-8 mt-4 max-w-md text-secondary-ink lg:text-lg">
          New arrivals and special deals, sent straight to your inbox.
        </p>
        <div aria-live="polite" className="w-full max-w-lg">
          {done ? (
            <p className="rounded-full bg-white px-6 py-4 font-medium">Thank you, lovely. You’re on the list.</p>
          ) : (
            <form noValidate onSubmit={submit}>
              <div className="flex gap-2 rounded-full bg-white p-1.5 shadow-petal ring-deep focus-within:ring-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  ref={input}
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "newsletter-error" : undefined}
                  className="min-w-0 flex-1 rounded-full bg-transparent px-5 outline-none placeholder:text-secondary-ink"
                />
                <button
                  type="submit"
                  className="min-h-12 shrink-0 rounded-full bg-deep px-7 font-semibold text-white transition-colors hover:bg-ink"
                >
                  Join
                </button>
              </div>
              {error && (
                <p id="newsletter-error" className="mt-3 text-sm font-medium text-deep">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
