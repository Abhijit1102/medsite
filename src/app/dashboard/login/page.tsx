import { redirect } from "next/navigation";
import { LoginForm } from "@/components/dashboard/login-form";
import { authConfigured, isAdmin, supabaseAuthEnabled } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff sign-in", robots: { index: false } };

export default async function Page() {
  if (await isAdmin()) redirect("/dashboard");
  return (
    <main className="mx-auto max-w-sm px-5 py-20">
      <h1 className="mb-6 text-2xl font-semibold">Staff sign-in</h1>
      {authConfigured() ? <LoginForm withEmail={supabaseAuthEnabled()} /> :
        <p>Sign-in is not set up. Add <code>ADMIN_PASSWORD</code> (8+ characters) to <code>.env.local</code> and restart.</p>}
    </main>
  );
}
