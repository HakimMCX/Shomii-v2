import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { Alert } from "@/components/ui/Alert";
import { getAdminSession } from "@/lib/auth";
import { signOut } from "@/lib/actions/auth";
import { firstParam, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await getAdminSession();
  if (session.state === "admin") redirect("/admin");
  const next = firstParam((await searchParams).next);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-brand/15 blur-[120px]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo tone="light" />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">Admin sign in</h1>
          <p className="mt-1.5 text-sm text-night-muted">Manage products, collections and analytics.</p>
        </div>

        <div className="a-card p-6 shadow-2xl shadow-black/40">
          {session.state === "unconfigured" && (
            <Alert kind="info" tone="dark" className="mb-5">
              Supabase isn&apos;t configured yet. Copy <code>.env.example</code> to <code>.env.local</code> and add your
              project keys, then restart the dev server.
            </Alert>
          )}
          {session.state === "forbidden" && (
            <div className="mb-5 space-y-3">
              <Alert kind="error" tone="dark">
                You&apos;re signed in as {session.email ?? "a user"}, but this account doesn&apos;t have admin access.
              </Alert>
              <form action={signOut}>
                <button type="submit" className="a-btn-secondary w-full">
                  Sign out
                </button>
              </form>
            </div>
          )}
          <LoginForm next={next} />
        </div>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-sm text-night-muted hover:text-night-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to site
        </Link>
      </div>
    </main>
  );
}
