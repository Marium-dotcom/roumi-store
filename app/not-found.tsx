import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <section className="shell py-16 lg:py-28">
      <h1 className="sr-only">Page not found</h1>
      <EmptyState title="This page slipped out of our bag" text="The link may be old or mistyped. The pretty things are this way.">
        <ButtonLink href="/">Back to home</ButtonLink>
      </EmptyState>
    </section>
  );
}
