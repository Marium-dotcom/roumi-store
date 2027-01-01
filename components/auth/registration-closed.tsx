import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";

export function RegistrationClosed() {
  return (
    <EmptyState title="Registration is closed" text="This store already has an admin, so no new admin can register here.">
      <ButtonLink href="/login">Admin login</ButtonLink>
    </EmptyState>
  );
}
