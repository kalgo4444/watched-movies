"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/shared/lib/supabase/server";

export type AuthState = { error: string | null; message: string | null };

const MIN_PASSWORD_LENGTH = 6;

type Credentials = { email: string; password: string };

function readCredentials(formData: FormData): Credentials | string {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email) return "Email is required";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return { email, password };
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = readCredentials(formData);
  if (typeof credentials === "string") {
    return { error: credentials, message: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials);
  if (error) return { error: error.message, message: null };

  redirect("/movies");
}

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = readCredentials(formData);
  if (typeof credentials === "string") {
    return { error: credentials, message: null };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(credentials);
  if (error) return { error: error.message, message: null };
  // "Confirm email" enabled in Supabase → no session until the user confirms.
  if (!data.session) {
    return {
      error: null,
      message: "Check your email to confirm your account.",
    };
  }

  // signUp opens a session; close it so the user has to log in explicitly.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
