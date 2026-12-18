"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { CENTRAL_PRICING, OccasionKey } from "@/config/central-pricing";

interface DemoBottomCtaBarProps {
  occasion: OccasionKey;
  href: string;
  label?: string;
  tone?: "rose" | "royal" | "burgundy";
}

export function DemoBottomCtaBar({
  occasion,
  href,
  label = "Customize This Gift",
  tone = "rose",
}: DemoBottomCtaBarProps) {
  const price = CENTRAL_PRICING.occasionPrices[occasion];

  const barTheme =
    tone === "royal"
      ? "bg-[#1C040A]/95 border-[#D4AF37]/60 text-[#FAF7F2]"
      : tone === "burgundy"
      ? "bg-[#541D2B]/95 border-[#E7C68C]/50 text-[#FAF7F2]"
      : "bg-white/95 border-[#E5D5C5] text-[#211715]";

  const ctaBtnTheme =
    tone === "royal"
      ? "bg-gradient-to-r from-[#C5A36A] via-[#D4AF37] to-[#B8924B] text-[#2E0B14]"
      : tone === "burgundy"
      ? "bg-[#E7C68C] text-[#2E0B14] hover:bg-[#F1D5A3]"
      : "bg-[#541D2B] text-[#FAF7F2] hover:bg-[#3E131E]";

  return (
    <div
      data-testid="demo-cta-bar"
      className="fixed bottom-0 inset-x-0 z-[60] px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-5 sm:left-auto sm:right-6 sm:inset-x-auto sm:p-0 pointer-events-none flex justify-center sm:justify-end"
    >
      <div
        className={`pointer-events-auto w-full sm:w-auto max-w-[calc(100vw-1.5rem)] rounded-full border shadow-xl backdrop-blur-md px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3 ${barTheme}`}
      >
        <div className="flex flex-col leading-tight pl-1 min-w-0">
          <span className="font-serif font-bold text-xs tabular-nums truncate">
            ₹{price.toLocaleString("en-IN")}{" "}
            <span className="font-sans font-normal text-[10px] opacity-80">
              ({CENTRAL_PRICING.gstNote})
            </span>
          </span>
          <span className="text-[10px] opacity-75 truncate">
            Free preview &bull; 12 mo hosting
          </span>
        </div>

        <Link
          href={href}
          className={`shrink-0 inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] rounded-full text-[11px] sm:text-xs font-serif font-bold shadow-sm transition-all active:scale-95 whitespace-nowrap ${ctaBtnTheme}`}
        >
          <Gift size={12} className="shrink-0" />
          <span>{label}</span>
          <ArrowRight size={12} className="shrink-0" />
        </Link>
      </div>
    </div>
  );
}
