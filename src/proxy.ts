import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

function getProxyJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.APP_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.NETLIFY === "true";

  if (isProduction) {
    if (!secret || secret.trim().length < 32) {
      console.error(
        "[FATAL SECURITY ERROR] In production, JWT_SECRET must be configured in environment variables with at least 32 characters."
      );
      return null;
    }
    return new TextEncoder().encode(secret.trim());
  }

  return new TextEncoder().encode(
    secret?.trim() || "expertomemories-secret-jwt-key-2025-secure!"
  );
}

const AUTH_ADMIN_COOKIE = "em_admin_token";
const AUTH_CUSTOMER_COOKIE = "em_customer_token";
const CUSTOMER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function isCustomerPayloadValid(payload: any): boolean {
  if (!payload || payload.role !== "customer" || typeof payload.iat !== "number") {
    return false;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  return nowSeconds - payload.iat <= CUSTOMER_SESSION_MAX_AGE_SECONDS;
}

async function verifyToken(token: string) {
  try {
    const secretKey = getProxyJwtSecret();
    if (!secretKey) return null; // Safe authentication failure in production if secret is unconfigured
    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch {
    return null;
  }
}

function isRequestHttps(request: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  const host = (request.nextUrl.hostname || "").toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.startsWith("192.168.") ||
    host.startsWith("10.") ||
    host.endsWith(".local")
  ) {
    return false;
  }
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.toLowerCase().includes("https");
  return request.nextUrl.protocol === "https:";
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const fullReturnPath = `${pathname}${search || ""}`;
  const secureCookie = isRequestHttps(request);

  // 1. ADMIN ROUTES: /studio and /studio/* (Strictly for Platform Administrators)
  if (pathname.startsWith("/studio")) {
    // If a customer accesses legacy /studio/editor/[id], redirect to clean customer route /editor/[id]
    if (pathname.startsWith("/studio/editor/")) {
      const editorId = pathname.replace("/studio/editor/", "");
      const editorUrl = request.nextUrl.clone();
      editorUrl.pathname = `/editor/${editorId}`;
      return NextResponse.redirect(editorUrl);
    }

    const adminCookie = request.cookies.get(AUTH_ADMIN_COOKIE)?.value;
    if (!adminCookie) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyToken(adminCookie);
    if (!payload || (payload as any).role !== "admin") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("redirect", fullReturnPath);
      loginUrl.searchParams.set("reason", "session_expired");
      const res = NextResponse.redirect(loginUrl);
      res.cookies.set(AUTH_ADMIN_COOKIE, "", {
        httpOnly: true,
        secure: secureCookie,
        sameSite: "lax",
        maxAge: 0,
        path: "/",
      });
      return res;
    }

    return NextResponse.next();
  }

  // 2. CUSTOMER ROUTES: /dashboard, /dashboard/*, /editor, /editor/*
  // Allow unauthenticated guests to access /dashboard/create and /editor/guest for free draft & preview
  const isGuestAccessibleStudioRoute =
    pathname === "/dashboard/create" || pathname === "/editor/guest";

  if (!isGuestAccessibleStudioRoute && (pathname.startsWith("/dashboard") || pathname.startsWith("/editor"))) {
    const customerCookie = request.cookies.get(AUTH_CUSTOMER_COOKIE)?.value;
    if (!customerCookie) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/customer/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("redirect", fullReturnPath);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyToken(customerCookie);
    if (!isCustomerPayloadValid(payload)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/customer/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("redirect", fullReturnPath);
      loginUrl.searchParams.set("reason", "session_expired");
      const res = NextResponse.redirect(loginUrl);
      res.cookies.set(AUTH_CUSTOMER_COOKIE, "", {
        httpOnly: true,
        secure: secureCookie,
        sameSite: "lax",
        maxAge: 0,
        path: "/",
      });
      return res;
    }

    return NextResponse.next();
  }

  // 3. ADMIN LOGIN REDIRECT: If already authenticated as admin, skip login page
  if (pathname === "/admin/login") {
    const adminCookie = request.cookies.get(AUTH_ADMIN_COOKIE)?.value;
    if (adminCookie) {
      const payload = await verifyToken(adminCookie);
      if (payload && (payload as any).role === "admin") {
        const studioUrl = request.nextUrl.clone();
        studioUrl.pathname = "/studio";
        return NextResponse.redirect(studioUrl);
      }
    }
  }

  // 4. CUSTOMER LOGIN REDIRECT: If already authenticated as customer, skip customer login page
  if (pathname === "/customer/login") {
    const customerCookie = request.cookies.get(AUTH_CUSTOMER_COOKIE)?.value;
    if (customerCookie) {
      const payload = await verifyToken(customerCookie);
      if (isCustomerPayloadValid(payload)) {
        const rawRedirect = request.nextUrl.searchParams.get("redirect") || "/dashboard";
        const safeRedirect =
          rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
            ? rawRedirect
            : "/dashboard";
        const targetUrl = new URL(safeRedirect, request.url);
        if (targetUrl.origin !== request.nextUrl.origin) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
        return NextResponse.redirect(targetUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/studio/:path*",
    "/dashboard/:path*",
    "/editor/:path*",
    "/admin/login",
    "/customer/login",
  ],
};
