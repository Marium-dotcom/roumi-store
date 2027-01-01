import type { Metadata } from "next";
import { Suspense } from "react";
import { logoutAdmin } from "@/actions/auth";
import { ButtonLink } from "@/components/ui/button-link";
import { PageBanner } from "@/components/product/catalog-page";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default function DashboardPage() {
  return (
    <>
      <PageBanner title="Dashboard" description="Behind the scenes at Roumi Store." />
      <section aria-label="Dashboard" className="shell min-h-72 py-10 lg:py-16">
        <Suspense fallback={<p className="text-secondary-ink">One moment…</p>}>
          <DashboardHome />
        </Suspense>
      </section>
    </>
  );
}

async function DashboardHome() {
  const admin = await requireAdmin();
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-blush p-7 lg:p-10">
      <div className="min-w-0">
        <h2 className="break-words font-serif text-3xl lg:text-4xl">Hello, {admin.name}</h2>
        <p className="mt-2 break-words text-secondary-ink">You’re logged in as {admin.email}.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink href="/dashboard/products">Products</ButtonLink>
        <ButtonLink href="/dashboard/categories">Categories</ButtonLink>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="min-h-12 rounded-full border border-deep px-7 font-semibold text-deep transition-colors duration-300 hover:bg-deep hover:text-white"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
