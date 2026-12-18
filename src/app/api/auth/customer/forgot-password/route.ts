import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { CustomerUser } from "@/models/CustomerUser";
import { hashPassword, comparePassword } from "@/lib/auth";
import { sendTransactionalEmail, isEmailDeliveryConfigured } from "@/lib/email-delivery";

const ForgotSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("request"),
    email: z.string().trim().email("Enter a valid email address"),
  }),
  z.object({
    action: z.literal("reset"),
    email: z.string().trim().email("Enter a valid email address"),
    code: z.string().trim().min(6, "Enter the 6-digit reset code"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = ForgotSchema.parse(body);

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
              "Automated password reset email is currently unavailable. Please contact support@expertomemories.shop from your registered email address for assistance.",
            todoMissing: true,
          },
          { status: 503 }
        );
      }

      const user = await CustomerUser.findOne({ email });
      if (user && !user.isSuspended) {
        const resetCode = String(crypto.randomInt(100000, 999999));
        user.resetTokenHash = await hashPassword(resetCode);
        user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();

        await sendTransactionalEmail({
          to: email,
          subject: "ExpertoMemories Password Reset Code",
          html: `<p>Use this 6-digit code to reset your ExpertoMemories password: <strong style="font-size:20px;letter-spacing:3px">${resetCode}</strong>. Valid for 30 minutes.</p>`,
        });
      }

      return NextResponse.json({
        success: true,
        message: "If an account exists for that email, a 6-digit reset code has been sent.",
      });
    }

    const user = await CustomerUser.findOne({ email });
    if (!user || !user.resetTokenHash || !user.resetTokenExpiresAt) {
      return NextResponse.json(
        { error: "No active password reset request found." },
        { status: 400 }
      );
    }
    if (user.resetTokenExpiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Reset code has expired. Please request a new one." },
        { status: 400 }
      );
    }
    const valid = await comparePassword(validated.code, user.resetTokenHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid reset code." }, { status: 401 });
    }

    user.passwordHash = await hashPassword(validated.newPassword);
    user.resetTokenHash = undefined;
    user.resetTokenExpiresAt = undefined;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (err: any) {
    if (err.name === "ZodError" || err.issues) {
      return NextResponse.json(
        { error: err.issues?.[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process password reset." }, { status: 500 });
  }
}
