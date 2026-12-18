import { BUSINESS_IDENTITY, isConfiguredValue } from "./business-identity";

export type OccasionKey = "anniversary" | "apology" | "birthday" | "love" | "wedding";

export interface CentralProductPrice {
  id: string;
  slug: string;
  occasionType: OccasionKey;
  title: string;
  price: number;
  originalPrice: number;
}

const configuredRenewalPrice = isConfiguredValue(BUSINESS_IDENTITY.renewalPriceText)
  ? BUSINESS_IDENTITY.renewalPriceText
  : "";

const configuredGraceDays = isConfiguredValue(BUSINESS_IDENTITY.hostingExpiryGraceDays)
  ? BUSINESS_IDENTITY.hostingExpiryGraceDays
  : "";

export const CENTRAL_PRICING = {
  currency: "INR" as const,
  currencySymbol: "₹" as const,
  gstNote: "incl. GST",
  basePrice: 999,
  minPrice: 299,
  customDomainPrice: 1200,
  hostingDurationMonths: 12,
  cnameTarget: "cname.expertomemories.shop",
  renewalPriceText: configuredRenewalPrice,
  hostingSummary: configuredRenewalPrice
    ? `12 months hosting included · Renewal ${configuredRenewalPrice}`
    : "12 months hosting included · Optional annual renewal",
  expiryPolicyShort: configuredGraceDays
    ? `After 12 months, your link pauses safely for ${configuredGraceDays} days so you can renew from your dashboard without losing photos.`
    : "After 12 months, your link pauses safely during a post-expiry grace period so you can renew from your dashboard without losing photos.",
  renewalPolicyFull: `12 months cloud hosting included (incl. GST). ${
    configuredRenewalPrice
      ? `Optional annual renewal is ${configuredRenewalPrice} thereafter. `
      : "Optional annual renewal applies thereafter. "
  }After 12 months without renewal, your gift link pauses safely during ${
    configuredGraceDays ? `a ${configuredGraceDays}-day` : "a post-expiry"
  } grace window so nothing is lost immediately.`,
  paymentMethodsAllowed: "both" as "both" | "razorpay_only" | "upi_only",
  products: [
    {
      id: "prod-anniversary",
      slug: "anniversary",
      occasionType: "anniversary",
      title: "Our Forever Story",
      price: 299,
      originalPrice: 499,
    },
    {
      id: "prod-apology",
      slug: "apology",
      occasionType: "apology",
      title: "A Little Sorry, A Lot of Love",
      price: 349,
      originalPrice: 499,
    },
    {
      id: "prod-birthday",
      slug: "birthday",
      occasionType: "birthday",
      title: "The Birthday Chronicle",
      price: 349,
      originalPrice: 499,
    },
    {
      id: "prod-love",
      slug: "love",
      occasionType: "love",
      title: "The Secret World of Us",
      price: 349,
      originalPrice: 499,
    },
    {
      id: "prod-wedding",
      slug: "wedding",
      occasionType: "wedding",
      title: "The Royal Wedding Invitation",
      price: 999,
      originalPrice: 1999,
    },
    {
      id: "prod-wedding-luxury",
      slug: "luxury-wedding",
      occasionType: "wedding",
      title: "The Royal Wedding Invitation",
      price: 999,
      originalPrice: 1999,
    },
  ] satisfies CentralProductPrice[],
  occasionPrices: {
    anniversary: 299,
    apology: 349,
    birthday: 349,
    love: 349,
    wedding: 999,
  } satisfies Record<OccasionKey, number>,
  occasionOriginalPrices: {
    anniversary: 499,
    apology: 499,
    birthday: 499,
    love: 499,
    wedding: 1999,
  } satisfies Record<OccasionKey, number>,
} as const;

export function getCentralOccasionPricing(
  occasionOrSlug?: string | null,
  livePricing?: {
    occasionPrices?: Record<string, number>;
    products?: Array<{ slug: string; occasionType: string; price: number; originalPrice?: number }>;
  } | null
): { price: number; originalPrice: number } {
  const key = (occasionOrSlug || "wedding").toLowerCase().trim() as OccasionKey;
  const normalizedKey: OccasionKey =
    key.includes("anniversary")
      ? "anniversary"
      : key.includes("apology")
      ? "apology"
      : key.includes("birthday")
      ? "birthday"
      : key.includes("love")
      ? "love"
      : key.includes("wedding")
      ? "wedding"
      : "wedding";

  const fallbackPrice = CENTRAL_PRICING.occasionPrices[normalizedKey];
  const fallbackOriginal = CENTRAL_PRICING.occasionOriginalPrices[normalizedKey];

  if (!livePricing) {
    return { price: fallbackPrice, originalPrice: fallbackOriginal };
  }

  const prodMatch = livePricing.products?.find(
    (p) =>
      p.slug.toLowerCase() === key ||
      p.occasionType.toLowerCase() === normalizedKey
  );

  const livePrice =
    livePricing.occasionPrices?.[key] ??
    livePricing.occasionPrices?.[normalizedKey] ??
    prodMatch?.price;

  const price = typeof livePrice === "number" && livePrice > 0 ? livePrice : fallbackPrice;
  const originalPrice =
    typeof prodMatch?.originalPrice === "number" && prodMatch.originalPrice > price
      ? prodMatch.originalPrice
      : fallbackOriginal > price
      ? fallbackOriginal
      : price;

  return { price, originalPrice };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
