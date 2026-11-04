import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SortingAdminSession = {
  userId: string;
  email: string;
};

export async function isSortingAdminEmail(email: string): Promise<boolean> {
  const admin = createSupabaseAdminClient();
  if (!admin) return false;

  const normalized = email.trim().toLowerCase();
  const { data, error } = await admin
    .from("sorting_admins")
    .select("id")
    .eq("email", normalized)
    .maybeSingle();

  if (error) {
    console.error("sorting_admins lookup failed:", error.message);
    return false;
  }

  return Boolean(data);
}

export async function getSortingAdminSession(): Promise<SortingAdminSession | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return null;

  const allowed = await isSortingAdminEmail(user.email);
  if (!allowed) return null;

  return {
    userId: user.id,
    email: user.email.toLowerCase(),
  };
}
