import { NextRequest, NextResponse } from "next/server";
import { authTokenFor, AUTH_COOKIE } from "./lib/authToken";

/**
 * Optional cookie-based password gate (Next.js 16 names middleware `proxy`).
 * When SITE_PASSWORD is set, every page redirects to /login until the password is entered;
 * a one-year httpOnly cookie is then stored. Without SITE_PASSWORD the site is open
 * (so local development never prompts).
 */
export async function proxy(req: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();

  const { pathname } = req.nextUrl;
  if (pathname === "/login" || pathname === "/api/login") {
    return NextResponse.next();
  }

  const expected = await authTokenFor(password);
  const cookie = req.cookies.get(AUTH_COOKIE)?.value;
  if (cookie === expected) return NextResponse.next();

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}

// everything except static assets is protected
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
