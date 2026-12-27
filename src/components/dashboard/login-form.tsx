"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { loginSchema } from "@/lib/validation/schemas";

export function LoginForm({ withEmail }: { withEmail: boolean }) {
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const submit = handleSubmit(async (values) => {
    setError("");
    const res = await fetch("/api/admin/login", { method: "POST", body: JSON.stringify(values) }).catch(() => null);
    if (res?.ok) window.location.assign("/dashboard");
    else setError((await res?.json().catch(() => null))?.error ?? "Sign-in failed.");
  });
  return (
    <form onSubmit={submit} className="space-y-4">
      {withEmail && <Field label="Email"><Input type="email" autoComplete="username" required {...register("email")} /></Field>}
      <Field label="Password"><Input type="password" autoComplete="current-password" required {...register("password")} /></Field>
      {error && <p role="alert" className="text-sm text-green-800 dark:text-green-300">{error}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
