import { NextResponse } from "next/server";
import { getEffectivePricing } from "@/lib/pricing";
import { CENTRAL_PRICING } from "@/config/central-pricing";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const { effectivePricing } = await getEffectivePricing();
    const safeManualUpiConfig = effectivePricing.manualUpiConfig
      ? {
          upiId: effectivePricing.manualUpiConfig.upiId,
          displayName: effectivePricing.manualUpiConfig.displayName,
          qrCodeUrl: effectivePricing.manualUpiConfig.qrCodeUrl,
          bankName: effectivePricing.manualUpiConfig.bankName,
        }
      : undefined;

    return NextResponse.json(
      {
        success: true,
        pricing: {
          ...effectivePricing,
          manualUpiConfig: safeManualUpiConfig,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (err: any) {
    console.error("Failed to fetch platform pricing:", err);
    // Safe fallback preserving existing defaults
    return NextResponse.json(
      {
        success: true,
        pricing: {
          basePrice: CENTRAL_PRICING.basePrice,
          customDomainPrice: CENTRAL_PRICING.customDomainPrice,
          currency: CENTRAL_PRICING.currency,
          hostingDurationMonths: CENTRAL_PRICING.hostingDurationMonths,
          renewalPolicy: CENTRAL_PRICING.renewalPolicyFull,
          cnameTarget: CENTRAL_PRICING.cnameTarget,
          occasionPrices: { ...CENTRAL_PRICING.occasionPrices },
          products: CENTRAL_PRICING.products.map((p) => ({
            ...p,
            isCustomPrice: false,
            isActive: true,
          })),
          paymentMethodsAllowed: CENTRAL_PRICING.paymentMethodsAllowed,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  }
}
