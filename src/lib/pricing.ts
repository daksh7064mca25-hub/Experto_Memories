import { connectToDatabase } from "@/lib/mongodb";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { CatalogueProduct } from "@/models/CatalogueProduct";
import { CATALOG_PRODUCTS } from "@/config/products";
import { CENTRAL_PRICING } from "@/config/central-pricing";

export interface OccasionPricingInfo {
  id: string;
  slug: string;
  title: string;
  occasionType: string;
  price: number;
  originalPrice: number;
  isCustomPrice: boolean;
  isActive: boolean;
}

export interface EffectivePricingResult {
  basePrice: number;
  customDomainPrice: number;
  currency: string;
  hostingDurationMonths: number;
  renewalPolicy: string;
  cnameTarget: string;
  occasionPrices: Record<string, number>;
  products: OccasionPricingInfo[];
  paymentMethodsAllowed: "both" | "razorpay_only" | "upi_only";
  manualUpiConfig?: {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    displayName?: string;
    qrCodeUrl?: string;
  };
}

const PRICING_CACHE_TTL_MS = 60_000;
let cachedEffectivePricing: {
  expiresAt: number;
  data: EffectivePricingResult;
} | null = null;

/**
 * Computes authoritative server-side pricing by merging:
 * 1. Global PlatformSettings (basePrice, customDomainPrice)
 * 2. Database CatalogueProduct overrides
 * 3. Base catalog defaults (CATALOG_PRODUCTS)
 *
 * If occasionOrSlug is provided, resolves the specific productPrice.
 */
export async function getEffectivePricing(occasionOrSlug?: string): Promise<{
  productPrice: number;
  basePrice: number;
  customDomainPrice: number;
  effectivePricing: EffectivePricingResult;
}> {
  const now = Date.now();
  if (cachedEffectivePricing && now < cachedEffectivePricing.expiresAt) {
    const cached = cachedEffectivePricing.data;
    let productPrice = cached.basePrice;
    if (occasionOrSlug) {
      const key = occasionOrSlug.toLowerCase().trim();
      if (cached.occasionPrices[key] !== undefined) {
        productPrice = cached.occasionPrices[key];
      } else {
        const found = cached.products.find(
          (p) =>
            p.slug.toLowerCase() === key ||
            p.occasionType.toLowerCase() === key ||
            p.id.toLowerCase() === key
        );
        if (found) productPrice = found.price;
      }
    }
    return {
      productPrice,
      basePrice: cached.basePrice,
      customDomainPrice: cached.customDomainPrice,
      effectivePricing: cached,
    };
  }

  try {
    await connectToDatabase();
  } catch (err: any) {
    console.warn("Database connection unavailable in getEffectivePricing, falling back to cached catalog pricing:", err?.message || err);
  }

  let settings;
  try {
    settings = await getPlatformSettings();
  } catch (err) {
    console.warn("Failed to load PlatformSettings in getEffectivePricing, using defaults:", err);
    settings = {
      basePrice: CENTRAL_PRICING.basePrice,
      customDomainPrice: CENTRAL_PRICING.customDomainPrice,
      currency: CENTRAL_PRICING.currency,
      hostingDurationMonths: CENTRAL_PRICING.hostingDurationMonths,
      renewalPolicy: CENTRAL_PRICING.renewalPolicyFull,
      cnameTarget: CENTRAL_PRICING.cnameTarget,
      paymentMethodsAllowed: CENTRAL_PRICING.paymentMethodsAllowed,
    };
  }

  const basePrice = settings.basePrice || CENTRAL_PRICING.basePrice;
  const customDomainPrice = settings.customDomainPrice || CENTRAL_PRICING.customDomainPrice;
  const currency = settings.currency || CENTRAL_PRICING.currency;
  const hostingDurationMonths = settings.hostingDurationMonths || CENTRAL_PRICING.hostingDurationMonths;
  const renewalPolicy = settings.renewalPolicy || CENTRAL_PRICING.renewalPolicyFull;
  const cnameTarget = settings.cnameTarget || CENTRAL_PRICING.cnameTarget;

  let dbProducts: any[] = [];
  try {
    dbProducts = await CatalogueProduct.find().lean();
  } catch (err) {
    console.warn("Failed to load CatalogueProduct in getEffectivePricing:", err);
  }

  const occasionPrices: Record<string, number> = {};
  const products: OccasionPricingInfo[] = [];

  for (const def of CATALOG_PRODUCTS) {
    const override = dbProducts.find(
      (p) => p.productId === def.id || p.slug === def.slug || p.occasionType === def.occasionType
    );

    const price =
      override && typeof override.price === "number" && override.price >= 0
        ? override.price
        : typeof def.price === "number"
        ? def.price
        : basePrice;

    const originalPrice =
      override && typeof override.originalPrice === "number" && override.originalPrice >= 0
        ? override.originalPrice
        : def.originalPrice || price * 2;

    const isCustomPrice = Boolean(override && typeof override.price === "number");
    const isActive = override?.isActive !== undefined ? Boolean(override.isActive) : true;

    // Register by slug, occasionType, and product ID for seamless lookup
    occasionPrices[def.slug.toLowerCase()] = price;
    if (occasionPrices[def.occasionType.toLowerCase()] === undefined) {
      occasionPrices[def.occasionType.toLowerCase()] = price;
    }
    occasionPrices[def.id.toLowerCase()] = price;

    products.push({
      id: def.id,
      slug: def.slug,
      title: override?.title || def.title,
      occasionType: def.occasionType,
      price,
      originalPrice,
      isCustomPrice,
      isActive,
    });
  }

  // Determine price for requested occasion or slug
  let productPrice = basePrice;
  if (occasionOrSlug) {
    const key = occasionOrSlug.toLowerCase().trim();
    if (occasionPrices[key] !== undefined) {
      productPrice = occasionPrices[key];
    } else {
      // Check partial match (e.g. "wedding" in "prod-wedding")
      const found = products.find(
        (p) =>
          p.slug.toLowerCase() === key ||
          p.occasionType.toLowerCase() === key ||
          p.id.toLowerCase() === key
      );
      if (found) {
        productPrice = found.price;
      }
    }
  }

  const effectivePricing: EffectivePricingResult = {
    basePrice,
    customDomainPrice,
    currency,
    hostingDurationMonths,
    renewalPolicy,
    cnameTarget,
    occasionPrices,
    products,
    paymentMethodsAllowed: (settings?.paymentMethodsAllowed as any) || "both",
    manualUpiConfig: settings?.manualUpiConfig,
  };

  cachedEffectivePricing = {
    expiresAt: Date.now() + PRICING_CACHE_TTL_MS,
    data: effectivePricing,
  };

  return {
    productPrice,
    basePrice,
    customDomainPrice,
    effectivePricing,
  };
}
