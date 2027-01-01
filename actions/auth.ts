"use server";

import { redirect } from "next/navigation";
import { connectDatabase } from "@/lib/database";
import { readText } from "@/lib/form-data";
import { allowLoginAttempt, clearLoginAttempts } from "@/lib/login-limit";
import { createSession, deleteSession } from "@/lib/session";
import { checkAdminPassword, createFirstAdmin } from "@/lib/users";
import type { LoginState, RegisterState } from "@/types/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Creates the first admin. Refuses once any admin exists. */
export async function registerAdmin(_previous: RegisterState, formData: FormData): Promise<RegisterState> {
  const name = readText(formData, "name").trim();
  const email = readText(formData, "email").trim().toLowerCase();
  const password = readText(formData, "password");
  const values = { name, email };

  const errors: RegisterState["errors"] = {};
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 80) errors.name = "Use 80 characters or fewer.";
  if (!email) errors.email = "Enter your email.";
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = "Enter an email like name@example.com.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (password.length > 128) errors.password = "Use 128 characters or fewer.";
  else if (password !== readText(formData, "confirmPassword")) errors.confirmPassword = "The passwords don’t match.";
  if (Object.keys(errors).length) return { status: "error", errors, values };

  try {
    const result = await createFirstAdmin({ name, email, password });
    if (result === "admin-exists") return { status: "closed" };
    return { status: "success", values };
  } catch (error) {
    console.error("Admin registration failed:", error);
    return { status: "error", message: "We couldn’t create your account. Please try again in a moment.", values };
  }
}

export async function loginAdmin(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = readText(formData, "email").trim().toLowerCase();
  const password = readText(formData, "password");
  const values = { email };

  const errors: LoginState["errors"] = {};
  if (!email) errors.email = "Enter your email.";
  if (!password) errors.password = "Enter your password.";
  if (Object.keys(errors).length) return { errors, values };

  // One message for every mismatch, so the form never reveals which emails exist.
  const mismatch: LoginState = { message: "That email and password don’t match.", values };
  if (email.length > 254 || password.length > 128) return mismatch;

  try {
    await connectDatabase();
    if (!(await allowLoginAttempt(email))) {
      return { message: "Too many attempts. Please wait 15 minutes and try again.", values };
    }
    const adminId = await checkAdminPassword(email, password);
    if (!adminId) return mismatch;
    await clearLoginAttempts(email);
    await createSession(adminId);
  } catch (error) {
    console.error("Admin login failed:", error);
    return { message: "We couldn’t log you in. Please try again in a moment.", values };
  }

  // redirect() works by throwing, so it has to stay outside the try block.
  redirect("/dashboard");
}

export async function logoutAdmin() {
  await deleteSession();
  redirect("/login");
}
