import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Protects every /admin route (Next.js 16 Proxy — formerly Middleware).
 *
 * - Unauthenticated users are redirected to /admin/login?next=<path>.
 * - Authenticated users visiting /admin/login are sent to /admin.
 *
 * Authorization is *also* re-checked in the admin layout and inside every
 * Server Action — the Proxy is the first gate, not the only one.
 */
export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;
  const isLogin = path === "/admin/login";

  if (!user && !isLogin) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", path);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isLogin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
