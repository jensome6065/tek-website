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

  // The ceremony demo (fake names) is for local rehearsal only. Block it here
  // because the page itself can't send a 404 status once streaming starts.
  if (
    pathname === "/sorting/ceremony/demo" &&
    process.env.NODE_ENV === "production"
  ) {
    return new NextResponse("Not found", { status: 404 });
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
    "/sorting/ceremony/demo",
    "/auth/callback",
  ],
};
