export type RegisterField = "name" | "email" | "password" | "confirmPassword";

export interface RegisterState {
  status: "idle" | "error" | "success" | "closed";
  message?: string;
  errors?: Partial<Record<RegisterField, string>>;
  /** Sent back so the form keeps what was typed. Never includes passwords. */
  values?: { name: string; email: string };
}

export type LoginField = "email" | "password";

export interface LoginState {
  message?: string;
  errors?: Partial<Record<LoginField, string>>;
  values?: { email: string };
}
