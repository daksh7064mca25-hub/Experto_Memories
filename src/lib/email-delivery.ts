/**
 * Transactional Email Helper (OTP & Password Reset)
 * Set RESEND_API_KEY and EMAIL_FROM in environment variables to enable live email delivery.
 */

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; todoMissing: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "ExpertoMemories <no-reply@expertomemories.shop>";

  if (!apiKey) {
    return {
      sent: false,
      todoMissing: true,
      error: "Email delivery is currently unavailable. Please sign in with your email and password.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        sent: false,
        todoMissing: false,
        error: text || `Email API failed (${res.status})`,
      };
    }

    return { sent: true, todoMissing: false };
  } catch (err: any) {
    return {
      sent: false,
      todoMissing: false,
      error: err?.message || "Email network failure",
    };
  }
}
