import { NextRequest, NextResponse } from "next/server";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session-token";

const PUBLIC_PREFIXES = [
  "/",
  "/how-it-works",
  "/about-organ-donation",
  "/faq",
  "/contact",
  "/register-donor",
  "/login",
  "/hospital/register",
];

function isPublicPath(pathname: string) {
  if (pathname.startsWith("/api/auth/")) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/favicon")) return true;
  if (PUBLIC_PREFIXES.includes(pathname)) return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublicPath(pathname) && pathname !== "/") {
    // still allow "/" through; handled below only for auth pages redirect
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await readSessionToken(token) : null;

  const donorRoutes = [
    "/dashboard",
    "/profile",
    "/donor-preferences",
    "/notifications",
    "/settings",
  ];
  const hospitalRoutes = pathname.startsWith("/hospital") && pathname !== "/hospital/register";
  const adminRoutes = pathname.startsWith("/admin");
  const protectedDonor = donorRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  if ((protectedDonor || hospitalRoutes || adminRoutes) && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (session && (pathname === "/login" || pathname === "/register-donor")) {
    const url = request.nextUrl.clone();
    url.pathname =
      session.role === "SYSTEM_ADMIN"
        ? "/admin"
        : session.role === "HEALTHCARE_STAFF"
          ? "/hospital/dashboard"
          : "/dashboard";
    return NextResponse.redirect(url);
  }

  if (protectedDonor && session && session.role !== "DONOR") {
    return NextResponse.redirect(new URL(homeFor(session.role), request.url));
  }
  if (hospitalRoutes && session && session.role !== "HEALTHCARE_STAFF" && session.role !== "SYSTEM_ADMIN") {
    return NextResponse.redirect(new URL(homeFor(session.role), request.url));
  }
  if (adminRoutes && session && session.role !== "SYSTEM_ADMIN") {
    return NextResponse.redirect(new URL(homeFor(session.role), request.url));
  }

  return NextResponse.next();
}

function homeFor(role: string) {
  if (role === "SYSTEM_ADMIN") return "/admin";
  if (role === "HEALTHCARE_STAFF") return "/hospital/dashboard";
  return "/dashboard";
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
