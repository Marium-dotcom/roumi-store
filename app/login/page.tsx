import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { PageBanner } from "@/components/product/catalog-page";
import { getAdmin, type Admin } from "@/lib/session";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <>
      <PageBanner title="Log in" description="For the Roumi Store team. Shoppers don’t need an account." />
      <section aria-label="Admin login" className="shell min-h-[26rem] py-10 lg:py-16">
        <Suspense fallback={<p className="text-center text-secondary-ink">One moment…</p>}>
          <Login />
        </Suspense>
      </section>
    </>
  );
}

/** Skips the form for an admin who is already signed in. */
async function Login() {
  // Outside the try block, so Next.js can pause prerendering here without it looking like an error.
  await connection();

  let admin: Admin | null = null;
  try {
    admin = await getAdmin();
  } catch (error) {
    // Still show the form: submitting it explains that something is wrong.
    console.error("Could not check the current session:", error);
  }
  if (admin) redirect("/dashboard");
  return <LoginForm />;
}
