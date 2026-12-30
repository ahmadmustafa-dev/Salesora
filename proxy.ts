import { randomBytes } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export async function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString("base64");
  const isDev = process.env.NODE_ENV !== "production";
  const isWorkspaceRoute =
    request.nextUrl.pathname === "/workspace" || request.nextUrl.pathname.startsWith("/workspace/");
  const isAuthRoute = request.nextUrl.pathname === "/sign-in" || request.nextUrl.pathname === "/auth/callback";
  const supabaseConfig = isWorkspaceRoute || isAuthRoute ? getSupabasePublicConfig() : null;
  const connectSources = ["'self'"];
  if (supabaseConfig) connectSources.push(supabaseConfig.origin);

  const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", "'unsafe-inline'"];
  if (isDev) scriptSrc.push("'unsafe-eval'");

  const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSources.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  // Clone the request headers and forward them to the app. `NextResponse.next({ request })`
  // with a bare NextRequest does not reliably propagate modified request headers upstream.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  if (isWorkspaceRoute) {
    if (!supabaseConfig) {
      response = NextResponse.redirect(new URL("/sign-in?error=setup", request.url));
    } else {
      const supabase = createServerClient<Database>(supabaseConfig.url, supabaseConfig.anonKey, {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request: { headers: requestHeaders } });
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      });

      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        const redirectUrl = new URL("/sign-in", request.url);
        redirectUrl.searchParams.set("next", request.nextUrl.pathname);
        if (error) redirectUrl.searchParams.set("error", "verification_failed");
        const redirectResponse = NextResponse.redirect(redirectUrl);
        response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
        response = redirectResponse;
      }
    }
  }

  response.headers.set("Content-Security-Policy", contentSecurityPolicy);

  if (process.env.NODE_ENV === "production" && request.nextUrl.protocol === "https:") {
    response.headers.set("Strict-Transport-Security", "max-age=31536000");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
