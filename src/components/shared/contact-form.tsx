"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { contactSchema, type ContactInput } from "@/lib/validation/schemas";

export function ContactForm({ siteKey, source = "contact-form", initialMessage = "" }: { siteKey: string; source?: ContactInput["source"]; initialMessage?: string }) {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { siteSlug: siteKey, source, name: "", contact: "", body: initialMessage },
  });
  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(values) });
      if (res.ok) setDone(true);
      else setServerError((await res.json()).error ?? "Something went wrong.");
    } catch { setServerError("No connection. Please try again or call us."); }
  });
  if (done) return <p role="status" className="font-medium">Message sent. The team will get back to you.</p>;
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Your name" error={errors.name?.message}><Input autoComplete="name" aria-invalid={!!errors.name} {...register("name")} /></Field>
      <Field label="Phone or email" error={errors.contact?.message}><Input aria-invalid={!!errors.contact} {...register("contact")} /></Field>
      <Field label="Message (no reports or detailed medical history)" error={errors.body?.message}><Textarea rows={3} aria-invalid={!!errors.body} {...register("body")} /></Field>
      <label className="flex gap-2 text-sm"><input type="checkbox" className="mt-1" {...register("consent")} />I agree that my details may be used to reply to me.</label>
      {errors.consent && <p role="alert" className="text-sm text-green-800 dark:text-green-300">{errors.consent.message}</p>}
      {serverError && <p role="alert" className="text-sm text-green-800 dark:text-green-300">{serverError}</p>}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
