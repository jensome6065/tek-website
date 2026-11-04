import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/sorting/admin-login-form";
import { PageHero } from "@/components/shared/page-hero";
import { getSortingAdminSession } from "@/lib/sorting/admin-auth";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sorting Admin Sign In",
  robots: { index: false, follow: false },
};

function safeNextPath(value: string | undefined): string {
  if (value && value.startsWith("/sorting/")) return value;
  return "/sorting/admin";
}

export default async function SortingAdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);

  const session = await getSortingAdminSession();
  if (session) {
    redirect(nextPath);
  }

  const authConfigured = isSupabaseAuthConfigured();

  return (
    <>
      <PageHero
        eyebrow="House Sorting"
        title="Admin sign in"
        description="E-board only. Magic link access for reviewing submissions and running the ceremony."
      />
      <section className="bg-background-warm pb-20 pt-4 sm:pb-28">
        <div className="container-page max-w-lg">
          {!authConfigured ? (
            <div className="rounded-3xl bg-card p-8 text-muted shadow-soft">
              Supabase auth is not configured. Add{" "}
              <code className="text-dark-neutral">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="text-dark-neutral">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              (publishable key) to{" "}
              <code className="text-dark-neutral">.env.local</code>.
            </div>
          ) : (
            <>
              {params.error === "auth" ? (
                <p className="mb-4 text-sm text-maroon" role="alert">
                  Sign-in link was invalid or expired. Request a new one.
                </p>
              ) : null}
              <AdminLoginForm nextPath={nextPath} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
