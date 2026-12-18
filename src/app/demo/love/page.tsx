import { Metadata, Viewport } from "next";
import { LoveRenderer } from "@/components/love/LoveRenderer";
import { LOVE_DEMO_PROJECT } from "@/config/love-demo-data";
import { DemoBottomCtaBar } from "@/components/navigation/DemoBottomCtaBar";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";
import Link from "next/link";
import { ArrowLeft, Sparkles, Gift } from "lucide-react";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Our Little Love Story — Interactive Digital Love Book | ExpertoMemories",
  description:
    "Open a realistic, interactive digital love book crafted exclusively for your partner. Features handwritten love letters, Polaroid scrapbook memories, love reasons, date coupons, and songs.",
  openGraph: {
    title: "Our Little Love Story — Interactive Digital Love Book | ExpertoMemories",
    description: "A realistic digital love book with turning pages, handwritten letters, and couple memories.",
    type: "website",
  },
};

export default function LoveDemoPage() {
  const lovePrice = CENTRAL_PRICING.occasionPrices.love;

  return (
    <div
      data-demo-page="true"
      className="relative min-h-screen flex flex-col pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28"
    >
      {/* Sticky Demo Mode Header with Pricing & Customize CTA */}
      <aside
        aria-label="ExpertoMemories Love Book Live Demo"
        className="sticky top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-rose-200/80 shadow-sm"
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/#products"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-rose-200 text-stone-700 hover:bg-rose-50 transition-colors shrink-0"
              title="Return to Gifts Catalog"
            >
              <ArrowLeft size={13} />
              <span className="hidden xs:inline sm:inline">Back to Gifts</span>
              <span className="xs:hidden sm:hidden">Back</span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-serif font-bold text-[11px] bg-[#541D2B] text-[#FAF7F2] shadow-2xs shrink-0">
              <Sparkles size={11} className="text-[#E6C687]" />
              <span>LIVE DEMO • Riya &amp; Arjun</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline text-[11px] font-serif font-semibold text-stone-700 tabular-nums">
              {formatINR(lovePrice)} ({CENTRAL_PRICING.gstNote})
            </span>
            <Link
              href="/dashboard/create?occasion=love"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-serif font-bold bg-[#541D2B] hover:bg-[#3E131E] text-[#FAF7F2] shadow-sm transition-colors"
            >
              <Gift size={12} />
              <span>Customize • {formatINR(lovePrice)}</span>
            </Link>
          </div>
        </div>
      </aside>

      <DemoBottomCtaBar
        occasion="love"
        href="/dashboard/create?occasion=love"
        label="Customize Love Book"
        tone="burgundy"
      />

      <main className="flex-1">
        <LoveRenderer project={LOVE_DEMO_PROJECT} previewMode={false} />
      </main>
    </div>
  );
}
