import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { CustomerUser } from "@/models/CustomerUser";
import {
  hashPassword,
  comparePassword,
  signCustomerToken,
  getCustomerAuthCookieOptions,
  AUTH_CUSTOMER_COOKIE_NAME,
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
} from "@/lib/auth";
import { sendTransactionalEmail, isEmailDeliveryConfigured } from "@/lib/email-delivery";

const OtpSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("request"),
    email: z.string().trim().email("Enter a valid email address"),
    name: z.string().trim().optional(),
  }),
  z.object({
    action: z.literal("verify"),
    email: z.string().trim().email("Enter a valid email address"),
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP code"),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = OtpSchema.parse(body);

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({ error: "Database connection unavailable" }, { status: 503 });
    }

    const email = validated.email.toLowerCase();

    if (validated.action === "request") {
      if (!isEmailDeliveryConfigured()) {
        return NextResponse.json(
          {
            error:
              "Email OTP sign-in is not currently available. Please sign in with your email and password.",
            todoMissing: true,
          },
          { status: 503 }
        );
      }

      let user = await CustomerUser.findOne({ email });
      if (!user) {
        user = await CustomerUser.create({
          email,
          name: validated.name?.trim() || email.split("@")[0],
          authProvider: "otp",
        });
      }
      if (user.isSuspended) {
        return NextResponse.json(
          { error: "This account has been suspended. Please contact support@expertomemories.shop." },
          { status: 403 }
        );
      }

      const otpCode = String(crypto.randomInt(100000, 999999));
      user.otpCodeHash = await hashPassword(otpCode);
      user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      const emailRes = await sendTransactionalEmail({
        to: email,
        subject: "Your ExpertoMemories One-Time Sign-In Code",
        html: `<p>Your ExpertoMemories sign-in OTP is <strong style="font-size:20px;letter-spacing:3px">${otpCode}</strong>. It expires in 10 minutes.</p>`,
      });

      if (!emailRes.sent) {
        return NextResponse.json(
          { error: emailRes.error || "Unable to send OTP email." },
          { status: emailRes.todoMissing ? 503 : 502 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "A 6-digit OTP has been sent to your email address.",
      });
    }

    // Verify OTP
    const user = await CustomerUser.findOne({ email });
    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      return NextResponse.json(
        { error: "No active OTP request found. Please request a new code." },
        { status: 400 }
      );
    }
    if (user.otpExpiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a fresh 6-digit code." },
        { status: 400 }
      );
    }
    const isMatch = await comparePassword(validated.code, user.otpCodeHash);
    if (!isMatch) {
      return NextResponse.json({ error: "Invalid OTP code. Please try again." }, { status: 401 });
    }

    user.otpCodeHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    const token = await signCustomerToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone || "",
      role: "customer",
    });

    const res = NextResponse.json({
      success: true,
      customer: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        phone: user.phone || "",
      },
    });
    res.cookies.set(AUTH_CUSTOMER_COOKIE_NAME, token, getCustomerAuthCookieOptions(req));
    res.cookies.set(AUTH_COOKIE_NAME, "", { ...getAuthCookieOptions(req), maxAge: 0 });
    return res;
  } catch (err: any) {
    if (err.name === "ZodError" || err.issues) {
      return NextResponse.json(
        { error: err.issues?.[0]?.message || "Invalid OTP payload" },
        { status: 400 }
      );
    }
    console.error("Customer OTP error:", err);
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}
