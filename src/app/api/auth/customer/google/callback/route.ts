import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { CustomerUser } from "@/models/CustomerUser";
import {
  signCustomerToken,
  getCustomerAuthCookieOptions,
  AUTH_CUSTOMER_COOKIE_NAME,
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
} from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const rawState = url.searchParams.get("state") || "/dashboard";
  const decodedState = decodeURIComponent(rawState);
  const safeRedirect =
    decodedState.startsWith("/") && !decodedState.startsWith("//")
      ? decodedState
      : "/dashboard";

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    const loginUrl = new URL("/customer/login", url.origin);
    loginUrl.searchParams.set("redirect", safeRedirect);
    loginUrl.searchParams.set("error", "google_failed");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(/\/$/, "");
    const callbackUrl = `${appOrigin}/api/auth/customer/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error("Token exchange failed");
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();
    if (!profile?.email) {
      throw new Error("Google profile missing verified email");
    }

    await connectToDatabase();
    const cleanEmail = String(profile.email).toLowerCase().trim();
    let user = await CustomerUser.findOne({ email: cleanEmail });

    if (!user) {
      user = await CustomerUser.create({
        email: cleanEmail,
        name: profile.name || cleanEmail.split("@")[0],
        authProvider: "google",
        googleId: profile.id ? String(profile.id) : undefined,
      });
    } else if (!user.googleId && profile.id) {
      user.googleId = String(profile.id);
      await user.save();
    }

    if (user.isSuspended) {
      const loginUrl = new URL("/customer/login", url.origin);
      loginUrl.searchParams.set("error", "account_suspended");
      return NextResponse.redirect(loginUrl);
    }

    const jwtToken = await signCustomerToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone || "",
      role: "customer",
    });

    const res = NextResponse.redirect(new URL(safeRedirect, url.origin));
    res.cookies.set(AUTH_CUSTOMER_COOKIE_NAME, jwtToken, getCustomerAuthCookieOptions(req));
    res.cookies.set(AUTH_COOKIE_NAME, "", { ...getAuthCookieOptions(req), maxAge: 0 });
    return res;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    const loginUrl = new URL("/customer/login", url.origin);
    loginUrl.searchParams.set("redirect", safeRedirect);
    loginUrl.searchParams.set("error", "google_failed");
    return NextResponse.redirect(loginUrl);
  }
}
