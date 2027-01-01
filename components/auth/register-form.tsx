"use client";

import { useActionState } from "react";
import { registerAdmin } from "@/actions/auth";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import type { RegisterState } from "@/types/auth";
import { FormField, FormMessage, SubmitButton } from "@/components/ui/form-parts";
import { RegistrationClosed } from "./registration-closed";

const initialState: RegisterState = { status: "idle" };

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAdmin, initialState);

  if (state.status === "closed") return <RegistrationClosed />;
  if (state.status === "success") {
    return (
      <div role="status">
        <EmptyState
          title={`Welcome, ${state.values?.name}`}
          text="Your admin account is ready. Registration is now closed to everyone else."
        >
          <ButtonLink href="/login">Log in</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="mx-auto flex max-w-md flex-col gap-5">
      <FormField
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={80}
        error={state.errors?.name}
        defaultValue={state.values?.name}
      />
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        maxLength={254}
        error={state.errors?.email}
        defaultValue={state.values?.email}
      />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        hint="At least 8 characters."
        error={state.errors?.password}
      />
      <FormField
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        error={state.errors?.confirmPassword}
      />
      <FormMessage>{state.message}</FormMessage>
      <SubmitButton pending={pending}>{pending ? "Creating account…" : "Create admin account"}</SubmitButton>
    </form>
  );
}
