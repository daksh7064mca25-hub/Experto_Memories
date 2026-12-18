import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawRedirect = url.searchParams.get("redirect") || "/dashboard";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const backUrl = new URL("/customer/login", url.origin);
    backUrl.searchParams.set("redirect", safeRedirect);
    backUrl.searchParams.set("error", "google_todo");
    return NextResponse.redirect(backUrl);
  }

  const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(/\/$/, "");
  const callbackUrl = `${appOrigin}/api/auth/customer/google/callback`;

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", callbackUrl);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("prompt", "select_account");
  googleAuthUrl.searchParams.set("state", encodeURIComponent(safeRedirect));

  return NextResponse.redirect(googleAuthUrl);
}
