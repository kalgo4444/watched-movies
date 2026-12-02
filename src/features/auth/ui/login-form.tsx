"use client";

import { login } from "../actions";
import { AuthForm } from "./auth-form";

export function LoginForm() {
  return (
    <AuthForm
      title="Log in"
      description="Welcome back to your movie diary."
      submitLabel="Log in"
      action={login}
      alternate={{
        text: "No account?",
        href: "/register",
        label: "Register",
      }}
    />
  );
}
