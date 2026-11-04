"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSortingAdminEmail } from "@/lib/sorting/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";

export type MagicLinkState = {
  success: boolean;
  message: string;
};

export async function requestSortingAdminMagicLink(
  _prev: MagicLinkState,
  formData: FormData
): Promise<MagicLinkState> {
  if (!isSupabaseAuthConfigured()) {
    return {
      success: false,
      message: "Auth is not configured. Add Supabase public URL and anon key.",
    };
  }

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email || !email.includes("@")) {
    return {
      success: false,
      message: "Please enter a valid email.",
    };
  }

  const allowed = await isSortingAdminEmail(email);
  if (!allowed) {
    return {
      success: false,
      message: "This email is not on the sorting admin allowlist.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      success: false,
      message: "Could not start auth. Check Supabase configuration.",
    };
  }

  const headerStore = await headers();
  const headerOrigin = headerStore.get("origin");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  // Prefer the configured site URL in production so redirects match Supabase allowlist.
  const origin =
    process.env.NODE_ENV === "production"
      ? siteUrl ?? headerOrigin ?? "https://umasstek.com"
      : headerOrigin ?? siteUrl ?? "http://localhost:3000";

  const nextRaw = String(formData.get("next") ?? "/sorting/admin");
  const nextPath = nextRaw.startsWith("/sorting/")
    ? nextRaw
    : "/sorting/admin";

  const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo,
      shouldCreateUser: true,
    },
  });

  if (error) {
    console.error("Magic link error:", error.message, { emailRedirectTo });
    return {
      success: false,
      message: `Could not send the magic link: ${error.message}`,
    };
  }

  return {
    success: true,
    message: "Check your email for a sign-in link.",
  };
}

export async function signOutSortingAdmin() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/sorting/admin/login");
}
