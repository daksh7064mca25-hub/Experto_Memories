import { CustomerLoginClient } from "@/components/auth/CustomerLoginClient";

export const dynamic = "force-dynamic";

export default function CustomerLoginPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const emailOtpEnabled = Boolean(
    process.env.RESEND_API_KEY && process.env.EMAIL_FROM
  );

  return (
    <CustomerLoginClient
      googleEnabled={googleEnabled}
      emailOtpEnabled={emailOtpEnabled}
    />
  );
}
