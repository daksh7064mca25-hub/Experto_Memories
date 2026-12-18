"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  User,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

type AuthMode = "login" | "register" | "otp" | "forgot";

interface CustomerLoginClientProps {
  googleEnabled: boolean;
  emailOtpEnabled: boolean;
}

function CustomerAuthContent({
  googleEnabled,
  emailOtpEnabled,
}: CustomerLoginClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "/dashboard";
  const redirectUrl =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/dashboard";
  const isSessionExpired = searchParams.get("reason") === "session_expired";
  const oauthError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  // OTP & Forgot Password step states
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [resetStep, setResetStep] = useState<"request" | "confirm">("request");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const resetMessages = () => {
    setErrorMsg("");
    setInfoMsg("");
  };

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === "otp" && !emailOtpEnabled) return;
    setMode(nextMode);
    resetMessages();
    setOtpSent(false);
    setResetStep("request");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (mode === "register") {
      if (password.length < 8) {
        setErrorMsg("Password must be at least 8 characters long.");
        return;
      }
      if (!acceptedPolicies) {
        setErrorMsg("Please accept the Terms & Conditions and Privacy Policy to create an account.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/customer/register" : "/api/auth/customer/login";
      const payload =
        mode === "register"
          ? { name: name.trim(), email: email.trim(), password, phone: phone.trim() }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      router.push(redirectUrl);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (!otpSent) {
        const res = await fetch("/api/auth/customer/otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "request", email: email.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not send OTP");
        setOtpSent(true);
        setInfoMsg(data.message || "6-digit OTP sent to your email.");
      } else {
        const res = await fetch("/api/auth/customer/otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "verify",
            email: email.trim(),
            code: otpCode.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid OTP code");
        router.push(redirectUrl);
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "OTP request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (resetStep === "request") {
        const res = await fetch("/api/auth/customer/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "request", email: email.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to send reset code");
        setResetStep("confirm");
        setInfoMsg(data.message || "Check your inbox for your 6-digit reset code.");
      } else {
        if (newPassword.length < 8) {
          throw new Error("New password must be at least 8 characters.");
        }
        const res = await fetch("/api/auth/customer/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reset",
            email: email.trim(),
            code: resetCode.trim(),
            newPassword,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not reset password");
        setMode("login");
        setPassword("");
        setInfoMsg(data.message || "Password updated! Sign in with your new password.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Password reset error");
    } finally {
      setLoading(false);
    }
  };

  const oauthBannerMessage =
    oauthError === "google_todo" || oauthError === "google_failed"
      ? "Google Sign-In could not be completed right now. Please sign in using your email and password below."
      : oauthError === "account_suspended"
      ? "Your customer account is suspended. Please contact support@expertomemories.shop."
      : "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF7F2] via-white to-[#F7F0E8] text-stone-900 flex flex-col font-sans">
      {/* Responsive Non-Overlapping Top Header */}
      <header className="px-4 sm:px-6 min-h-16 py-2.5 flex items-center justify-between gap-2 border-b border-stone-200/80 bg-white sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2 group min-w-0" aria-label="ExpertoMemories Home">
          <div className="relative h-7 sm:h-8 w-auto shrink-0 flex items-center">
            <Image
              src="/branding/expertomemories-monogram.png"
              alt="ExpertoMemories EM Monogram"
              width={505}
              height={321}
              priority
              className="h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <span className="font-serif font-bold text-base sm:text-lg text-stone-900 truncate">
            ExpertoMemories
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-semibold text-stone-600 hover:text-[#541D2B] transition-colors shrink-0 whitespace-nowrap py-2 px-2.5 rounded-lg hover:bg-stone-100"
        >
          ← Back<span className="hidden sm:inline"> to Showcase</span>
        </Link>
      </header>

      {/* Main Container with bottom clearance above mobile floating chat */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-6 pb-28 sm:py-12 flex flex-col md:flex-row items-center justify-center gap-8 sm:gap-10">
        {/* Left: Value Proposition */}
        <div className="md:w-1/2 space-y-5 w-full">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#541D2B]/10 text-[#541D2B] border border-[#541D2B]/15">
            <Sparkles size={13} className="text-[#541D2B]" />
            <span>Self-Service Digital Gift Studio</span>
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
            Save Your Creation to Cloud &amp; Publish Anytime.
          </h1>

          <p className="text-sm text-stone-600 leading-relaxed">
            Guests can customize and preview gifts right away without signing up. Sign in or create a free account when you&apos;re ready to cloud-sync drafts across devices or publish live.
          </p>

          <div className="space-y-2.5 pt-1">
            {[
              "Try editor & free preview first as a guest",
              "Save drafts to cloud across phone & desktop",
              "Private hosted link or optional +₹1,200 custom domain",
              "Optional password gate for gift privacy",
            ].map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs text-stone-700">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div>
            <Link
              href="/dashboard/create"
              className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#541D2B] hover:underline"
            >
              <span>Or continue creating as a guest without an account →</span>
            </Link>
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="md:w-1/2 w-full max-w-md">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xl shadow-stone-200/50 space-y-5">
            {isSessionExpired && !errorMsg && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                Your session expired for your security. Please sign in again to continue.
              </div>
            )}

            {oauthBannerMessage && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs leading-relaxed">
                {oauthBannerMessage}
              </div>
            )}

            {/* Primary Mode Tabs */}
            <div
              className={`grid ${
                emailOtpEnabled ? "grid-cols-3" : "grid-cols-2"
              } rounded-2xl bg-stone-100 p-1 gap-1`}
            >
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`py-2 text-xs font-serif font-bold rounded-xl transition-all min-h-[40px] ${
                  mode === "login" || mode === "forgot"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`py-2 text-xs font-serif font-bold rounded-xl transition-all min-h-[40px] ${
                  mode === "register"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Sign Up
              </button>
              {emailOtpEnabled && (
                <button
                  type="button"
                  onClick={() => switchMode("otp")}
                  className={`py-2 text-xs font-serif font-bold rounded-xl transition-all min-h-[40px] ${
                    mode === "otp"
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  Email OTP
                </button>
              )}
            </div>

            {/* Google Sign-In Option (only rendered when configured) */}
            {googleEnabled && mode !== "forgot" && (
              <div className="space-y-3">
                <a
                  href={`/api/auth/customer/google?redirect=${encodeURIComponent(redirectUrl)}`}
                  className="w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors shadow-2xs min-h-[44px]"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.23 1.16-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.03 21.14 7.19 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5 13.99A7.19 7.19 0 0 1 4.62 12c0-.69.12-1.36.38-1.99V6.87H1.01A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.01 5.13l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.86 1.01 6.87l3.99 3.14c.98-2.96 3.74-5.16 7-5.16Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </a>

                <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  <span className="h-px flex-1 bg-stone-200" />
                  <span>or via email</span>
                  <span className="h-px flex-1 bg-stone-200" />
                </div>
              </div>
            )}

            {/* 1. PASSWORD LOGIN / REGISTER FORM */}
            {(mode === "login" || mode === "register") && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                {mode === "register" && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-800 mb-1">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rohan Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 pl-10 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                      />
                      <User size={16} className="absolute left-3.5 top-3 text-stone-400" />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 pl-10 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                    />
                    <Mail size={16} className="absolute left-3.5 top-3 text-stone-400" />
                  </div>
                </div>

                {mode === "register" && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-800 mb-1">
                      WhatsApp / Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2.5 pl-10 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                      />
                      <Phone size={16} className="absolute left-3.5 top-3 text-stone-400" />
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1">
                      Used only for order updates, custom domain support, and urgent gift link assistance.
                    </p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-stone-800">Password</label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => switchMode("forgot")}
                        className="text-xs font-semibold text-[#541D2B] hover:underline py-2 px-1 -my-1.5 min-h-[36px] inline-flex items-center"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={mode === "register" ? 8 : undefined}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 pl-10 pr-11 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B] font-mono"
                    />
                    <Lock size={16} className="absolute left-3.5 top-3 text-stone-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 flex items-center justify-center transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {mode === "register" && (
                    <p className="text-[11px] text-stone-600 mt-1">Minimum 8 characters</p>
                  )}
                </div>

                {mode === "register" && (
                  <label className="flex items-start gap-2.5 text-xs text-stone-600 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={acceptedPolicies}
                      onChange={(e) => setAcceptedPolicies(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#541D2B] rounded shrink-0"
                    />
                    <span className="leading-snug">
                      I agree to ExpertoMemories&apos;{" "}
                      <Link href="/terms" className="text-[#541D2B] font-semibold underline">
                        Terms &amp; Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-[#541D2B] font-semibold underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                )}

                {infoMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                    {infoMsg}
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 min-h-[48px] rounded-full font-serif font-bold text-sm bg-[#541D2B] hover:bg-[#3E131E] text-white shadow-lg shadow-[#541D2B]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>{mode === "register" ? "Creating Account..." : "Signing In..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === "register" ? "Create Free Account" : "Sign In to Studio"}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* 2. EMAIL OTP LOGIN FORM (only reachable when emailOtpEnabled) */}
            {emailOtpEnabled && mode === "otp" && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      disabled={otpSent}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 pl-10 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B] disabled:bg-stone-50"
                    />
                    <Mail size={16} className="absolute left-3.5 top-3 text-stone-400" />
                  </div>
                </div>

                {otpSent && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-800 mb-1">
                      6-Digit Email OTP
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-center text-base font-mono tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                    />
                  </div>
                )}

                {infoMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                    {infoMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 min-h-[48px] rounded-full font-serif font-bold text-sm bg-[#541D2B] hover:bg-[#3E131E] text-white shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <span>{otpSent ? "Verify OTP & Sign In" : "Send 6-Digit Email OTP"}</span>
                  )}
                </button>
              </form>
            )}

            {/* 3. FORGOT PASSWORD FORM */}
            {mode === "forgot" && (
              emailOtpEnabled ? (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-1.5">
                      <KeyRound size={15} className="text-[#541D2B]" />
                      <span>Reset Password</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="text-xs font-semibold text-stone-600 hover:underline"
                    >
                      Back to Sign In
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-800 mb-1">
                      Account Email
                    </label>
                    <input
                      type="email"
                      required
                      disabled={resetStep === "confirm"}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#541D2B] disabled:bg-stone-50"
                    />
                  </div>

                  {resetStep === "confirm" && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-stone-800 mb-1">
                          6-Digit Reset Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          placeholder="Enter 6-digit code"
                          value={resetCode}
                          onChange={(e) => setResetCode(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-800 mb-1">
                          New Password (minimum 8 characters)
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={8}
                          placeholder="••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#541D2B]"
                        />
                      </div>
                    </>
                  )}

                  {infoMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                      {infoMsg}
                    </div>
                  )}
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 min-h-[48px] rounded-full font-serif font-bold text-sm bg-[#541D2B] hover:bg-[#3E131E] text-white shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <span>{resetStep === "request" ? "Send Reset Code" : "Update Password"}</span>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-1.5">
                      <KeyRound size={15} className="text-[#541D2B]" />
                      <span>Need Password Help?</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="text-xs font-semibold text-[#541D2B] hover:underline"
                    >
                      Back to Sign In
                    </button>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Write to us from your registered email address at{" "}
                    <a
                      href="mailto:support@expertomemories.shop?subject=Password%20Reset%20Assistance"
                      className="font-semibold text-[#541D2B] underline"
                    >
                      support@expertomemories.shop
                    </a>{" "}
                    and our team will help restore access to your studio account promptly.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="w-full py-3 min-h-[44px] rounded-full font-serif font-bold text-xs bg-[#541D2B] text-white hover:bg-[#3E131E] transition-colors"
                  >
                    Return to Sign In
                  </button>
                </div>
              )
            )}

            <div className="pt-3 border-t border-stone-100 space-y-2.5 text-center">
              <Link
                href="/dashboard/create"
                className="inline-flex items-center justify-center min-h-[44px] w-full rounded-full border border-[#E0D8CB] bg-[#FAF7F2] hover:bg-[#F3ECE2] text-xs font-semibold text-[#541D2B] transition-colors"
              >
                Continue as Guest (Free Preview)
              </Link>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-600">
                <ShieldCheck size={14} className="text-emerald-700" />
                <span>256-Bit SSL Encrypted Customer Session</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function CustomerLoginClient(props: CustomerLoginClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
          <Loader2 size={24} className="animate-spin text-[#541D2B]" />
        </div>
      }
    >
      <CustomerAuthContent {...props} />
    </Suspense>
  );
}
