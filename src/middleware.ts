import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  // Supabase sometimes returns ?code= on Site URL (/). Forward to our callback.
  if (code && pathname !== "/auth/callback") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    if (!url.searchParams.get("next")) {
      url.searchParams.set("next", "/sorting/admin");
    }
    return NextResponse.redirect(url);
  }

  if (
    pathname.startsWith("/sorting/admin") ||
    pathname.startsWith("/sorting/ceremony") ||
    pathname === "/auth/callback"
  ) {
    return updateSupabaseSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/sorting/admin/:path*",
    "/sorting/ceremony",
    "/auth/callback",
  ],
};
