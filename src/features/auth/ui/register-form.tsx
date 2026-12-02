"use client";

import { register } from "../actions";
import { AuthForm } from "./auth-form";

export function RegisterForm() {
  return (
    <AuthForm
      title="Register"
      description="Start your watched movies diary."
      submitLabel="Create account"
      action={register}
      alternate={{
        text: "Already have an account?",
        href: "/login",
        label: "Log in",
      }}
    />
  );
}
