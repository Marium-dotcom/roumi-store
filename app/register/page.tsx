import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { RegistrationClosed } from "@/components/auth/registration-closed";
import { PageBanner } from "@/components/product/catalog-page";
import { EmptyState } from "@/components/ui/empty-state";
import { hasAdmin } from "@/lib/users";

export const metadata: Metadata = { title: "Admin registration", robots: { index: false, follow: false } };

export default function RegisterPage() {
  return (
    <>
      <PageBanner title="Register" description="Set up the admin account for Roumi Store." />
      <section aria-label="Admin registration" className="shell min-h-[34rem] py-10 lg:py-16">
        <Suspense fallback={<p className="text-center text-secondary-ink">Checking registration…</p>}>
          <Registration />
        </Suspense>
      </section>
    </>
  );
}

/** Decides what to show. The server action checks again before creating anything. */
async function Registration() {
  await connection();

  let closed: boolean;
  try {
    closed = await hasAdmin();
  } catch (error) {
    console.error("Could not check for an existing admin:", error);
    return <EmptyState title="We can’t load this right now" text="The database isn’t responding. Please refresh in a moment." />;
  }

  return closed ? <RegistrationClosed /> : <RegisterForm />;
}
