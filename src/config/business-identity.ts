/**
 * ExpertoMemories Business & Legal Identity Configuration
 * ---------------------------------------------------------------------------
 * Replace each [TODO: ...] placeholder with your verified commercial details
 * before final public launch.
 */

export const BUSINESS_IDENTITY = {
  brandName: "ExpertoMemories",
  legalBusinessName: "[TODO: Legal Business Name]",
  registeredAddress: "[TODO: Registered Business Address, City, State, PIN Code, India]",
  phoneWhatsApp: "[TODO: +91 XXXXX XXXXX Business Phone / WhatsApp]",
  whatsAppNumberDigits: "[TODO: 91XXXXXXXXXX]",
  supportEmail: "support@expertomemories.shop",
  gstin: "[TODO: GSTIN Number]",
  grievanceOfficerName: "[TODO: Grievance Officer Full Name]",
  grievanceOfficerEmail: "[TODO: grievance@expertomemories.shop]",
  supportHours: "[TODO: Support Hours, e.g. Mon–Sat, 10:00 AM – 7:00 PM IST]",
  manualUpiVerificationWindow: "[TODO: 2–4 hours during support hours]",
  hostingExpiryGraceDays: "[TODO: 30]",
  renewalPriceText: "₹[TODO: Annual Renewal Price]/year",
  founderName: "[TODO: Founder Name]",
  founderRole: "[TODO: Founder & Creative Director]",
  founderBio:
    "[TODO: Add a short 2–3 sentence story about why you started ExpertoMemories.]",
} as const;

export function isConfiguredValue(value?: string | null): value is string {
  return Boolean(value && value.trim().length > 0 && !value.includes("[TODO"));
}

export const BUSINESS_TODO_PLACEHOLDERS: Array<{
  field: string;
  placeholder: string;
  whereUsed: string;
}> = [
  {
    field: "Legal Business Name",
    placeholder: BUSINESS_IDENTITY.legalBusinessName,
    whereUsed: "Footer, /privacy, /terms, /refund",
  },
  {
    field: "Registered Business Address",
    placeholder: BUSINESS_IDENTITY.registeredAddress,
    whereUsed: "Footer, /privacy, /terms, /refund, /contact",
  },
  {
    field: "Business Phone / WhatsApp",
    placeholder: BUSINESS_IDENTITY.phoneWhatsApp,
    whereUsed: "Footer, /privacy, /terms, /refund, /contact, Elva handoff",
  },
  {
    field: "GSTIN",
    placeholder: BUSINESS_IDENTITY.gstin,
    whereUsed: "Footer, /privacy, /terms, /refund",
  },
  {
    field: "Grievance Officer Name & Email",
    placeholder: `${BUSINESS_IDENTITY.grievanceOfficerName} / ${BUSINESS_IDENTITY.grievanceOfficerEmail}`,
    whereUsed: "Footer, /privacy, /terms, /refund",
  },
  {
    field: "Annual Hosting Renewal Price",
    placeholder: BUSINESS_IDENTITY.renewalPriceText,
    whereUsed: "Homepage, /gifts, /birthdays, /weddings, /pricing, /faq, /terms, Publish modal",
  },
  {
    field: "Expiry Grace Window (Days)",
    placeholder: BUSINESS_IDENTITY.hostingExpiryGraceDays,
    whereUsed: "/terms, /faq, Expiry explanation",
  },
  {
    field: "Manual UPI Verification Time Window",
    placeholder: BUSINESS_IDENTITY.manualUpiVerificationWindow,
    whereUsed: "Publish modal, /checkout, /faq",
  },
];
