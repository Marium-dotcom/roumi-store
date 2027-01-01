import type { Metadata } from "next";
import { PageBanner } from "@/components/product/catalog-page";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <>
      <PageBanner title="Account" description="Shop as a guest, no sign-up needed." />
      <section aria-label="Account" className="shell py-6 lg:py-10">
        <EmptyState
          title="No account needed"
          text="You’ll check out as a guest. Your bag and wishlist are saved on this device."
        >
          <ButtonLink href="/wishlist">See your wishlist</ButtonLink>
        </EmptyState>
      </section>
    </>
  );
}
