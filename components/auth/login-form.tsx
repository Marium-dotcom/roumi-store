"use client";

import { useActionState } from "react";
import { loginAdmin } from "@/actions/auth";
import type { LoginState } from "@/types/auth";
import { FormField, FormMessage, SubmitButton } from "@/components/ui/form-parts";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAdmin, initialState);

  return (
    <form action={formAction} noValidate className="mx-auto flex max-w-md flex-col gap-5">
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        maxLength={254}
        error={state.errors?.email}
        defaultValue={state.values?.email}
      />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        error={state.errors?.password}
      />
      <FormMessage>{state.message}</FormMessage>
      <SubmitButton pending={pending}>{pending ? "Logging in…" : "Log in"}</SubmitButton>
    </form>
  );
}
