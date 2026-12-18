import Link from "next/link";
import { Metadata } from "next";
import { PublicHeader } from "@/components/navigation/PublicHeader";
import { LegalFooter } from "@/components/navigation/LegalFooter";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing & Hosting Plans | ExpertoMemories Studio",
  description:
    "Transparent all-inclusive INR pricing for ExpertoMemories digital gift websites and wedding invitations. Free live preview, 12 months cloud hosting included, optional custom domain.",
};

export default function PricingPage() {
  const hasRenewal = isConfiguredValue(BUSINESS_IDENTITY.renewalPriceText);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#211715] font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-5 sm:px-8 py-12 sm:py-16 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#541D2B]/10 text-[#541D2B] border border-[#541D2B]/15 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Sparkles size={12} />
            <span>Transparent One-Time Publishing</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#211715]">
            Simple, Honest Pricing
          </h1>
          <p className="text-xs sm:text-base text-[#57534E] leading-relaxed">
            Personalise and preview your entire gift website for free without signing up. Pay only when you are ready to publish live. All prices include GST and 12 months of cloud hosting.
          </p>
        </div>

        {/* All 5 Occasions Grid */}
        <section aria-label="Occasion Pricing" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CENTRAL_PRICING.products
            .filter(
              (product, idx, arr) =>
                arr.findIndex((p) => p.occasionType === product.occasionType) === idx
            )
            .map((product) => {
            const isWedding = product.occasionType === "wedding";
            return (
              <div
                key={product.id}
                className={`rounded-3xl p-6 sm:p-7 border flex flex-col justify-between space-y-6 transition-shadow hover:shadow-md ${
                  isWedding
                    ? "bg-gradient-to-br from-[#24060E] via-[#380D18] to-[#180309] text-[#FAF7F2] border-[#D4AF37]/50"
                    : "bg-white text-[#211715] border-[#EAE3D9]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-wider ${
                        isWedding
                          ? "bg-[#D4AF37]/20 text-[#E7C68C] border border-[#D4AF37]/40"
                          : "bg-[#FAF1F0] text-[#541D2B] border border-[#D9A6B5]/40"
                      }`}
                    >
                      {product.occasionType}
                    </span>
                    <span
                      className={`text-xs line-through tabular-nums ${
                        isWedding ? "text-[#D6CBC0]" : "text-stone-500"
                      }`}
                    >
                      {formatINR(product.originalPrice)}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold">
                      {product.title}
                    </h2>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-serif text-3xl font-bold tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      <span
                        className={`text-xs ${
                          isWedding ? "text-[#E6D9C8]/90" : "text-stone-600"
                        }`}
                      >
                        ({CENTRAL_PRICING.gstNote})
                      </span>
                    </div>
                  </div>

                  <ul
                    className={`space-y-2 text-xs pt-3 border-t ${
                      isWedding ? "border-[#D4AF37]/25 text-[#FAF7F2]/90" : "border-stone-100 text-stone-700"
                    }`}
                  >
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className={isWedding ? "text-[#E7C68C] shrink-0" : "text-emerald-600 shrink-0"} />
                      <span>12 months cloud hosting included</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className={isWedding ? "text-[#E7C68C] shrink-0" : "text-emerald-600 shrink-0"} />
                      <span>Free mobile &amp; desktop live preview</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className={isWedding ? "text-[#E7C68C] shrink-0" : "text-emerald-600 shrink-0"} />
                      <span>Private link, WhatsApp share &amp; QR card</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href={`/dashboard/create?occasion=${product.occasionType}`}
                  className={`w-full py-3 px-5 min-h-[44px] rounded-full text-xs font-serif font-bold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C68C] ${
                    isWedding
                      ? "bg-[#D4AF37] hover:bg-[#E7C68C] text-[#24060E]"
                      : "bg-[#541D2B] hover:bg-[#3E131E] text-white"
                  }`}
                >
                  <span>Start Personalising Free</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            );
          })}
        </section>

        {/* Custom Domain & Hosting Policy Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#541D2B]">
              <Globe size={20} />
              <h2 className="font-serif text-xl font-bold text-[#211715]">
                Optional Custom Domain (+{formatINR(CENTRAL_PRICING.customDomainPrice)})
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Every website includes a private link at{" "}
              <span className="font-mono text-[#541D2B]">expertomemories.shop/gift/your-slug</span> at no extra cost. You can optionally add custom domain setup for{" "}
              <strong>+{formatINR(CENTRAL_PRICING.customDomainPrice)} ({CENTRAL_PRICING.gstNote})</strong>{" "}
              and point your domain&rsquo;s CNAME to <span className="font-mono">{CENTRAL_PRICING.cnameTarget}</span>.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#541D2B]">
              <ShieldCheck size={20} />
              <h2 className="font-serif text-xl font-bold text-[#211715]">
                Hosting, Renewal &amp; UPI Payment
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              {CENTRAL_PRICING.hostingSummary}. {CENTRAL_PRICING.expiryPolicyShort}
              {hasRenewal ? ` Renewal rate: ${BUSINESS_IDENTITY.renewalPriceText}.` : ""}{" "}
              Payments currently use direct UPI transfer with 12-digit UTR verification.{" "}
              <Link href="/faq" className="text-[#541D2B] font-semibold underline">
                Read FAQ &rarr;
              </Link>
            </p>
          </div>
        </section>
      </main>

      <LegalFooter />
    </div>
  );
}
