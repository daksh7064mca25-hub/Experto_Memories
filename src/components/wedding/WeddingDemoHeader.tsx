"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Gift } from "lucide-react";
import { DemoBottomCtaBar } from "@/components/navigation/DemoBottomCtaBar";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";

interface Props {
  currentCollection: string;
}

const WEDDING_DEMO_LINKS = [
  { slug: "luxury", label: "Luxury Wedding" },
  { slug: "royal", label: "Royal Indian" },
  { slug: "hindu", label: "Traditional Hindu" },
  { slug: "punjabi", label: "Punjabi" },
  { slug: "muslim", label: "Muslim (Nikah)" },
  { slug: "christian", label: "Christian" },
  { slug: "destination", label: "Destination" },
];

export const WeddingDemoHeader: React.FC<Props> = ({ currentCollection }) => {
  const norm = (currentCollection || "royal").toLowerCase();
  const activeSlug = norm.includes("luxury")
    ? "luxury"
    : norm.includes("royal")
    ? "royal"
    : norm.includes("hindu") || norm.includes("vivah")
    ? "hindu"
    : norm.includes("punjabi")
    ? "punjabi"
    : norm.includes("muslim") || norm.includes("nikah")
    ? "muslim"
    : norm.includes("christian")
    ? "christian"
    : norm.includes("destination") || norm.includes("coastal")
    ? "destination"
    : "royal";

  const weddingPrice = CENTRAL_PRICING.occasionPrices.wedding;

  return (
    <>
      {/* Sticky Non-Overflowing Top Switcher Bar */}
      <aside
        aria-label="Wedding Collection Switcher"
        className="sticky top-0 inset-x-0 z-[60] w-full max-w-full overflow-x-hidden bg-[#1B070D]/95 backdrop-blur-md border-b border-[#D4AF37]/30 px-3 sm:px-4 py-2"
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href="/weddings"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-serif font-bold bg-black/75 text-[#FAF7F2] border border-[#D4AF37]/50 shadow-sm hover:bg-black transition-all whitespace-nowrap"
              >
                <ArrowLeft size={13} className="text-[#D4AF37]" />
                <span>Wedding Atelier</span>
              </Link>
              <span className="hidden lg:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-sans font-semibold bg-[#D4AF37] text-[#2E0B14] shadow-sm whitespace-nowrap">
                <Sparkles size={11} />
                <span>Interactive Demo</span>
              </span>
            </div>

            <Link
              href={`/dashboard/create?occasion=wedding&collection=${activeSlug}`}
              className="md:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-serif font-bold bg-[#D4AF37] text-[#2E0B14] shadow-sm whitespace-nowrap shrink-0"
            >
              <Gift size={11} />
              <span>Customize • {formatINR(weddingPrice)}</span>
            </Link>
          </div>

          {/* 7 Cultural Switcher Pills (scroll-snap clean within viewport width) */}
          <div className="relative flex-1 min-w-0 max-w-full md:flex md:justify-end">
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-full border border-white/15 overflow-x-auto scrollbar-none snap-x snap-mandatory max-w-full">
              {WEDDING_DEMO_LINKS.map((item) => {
                const isActive = activeSlug === item.slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/demo/wedding/${item.slug}`}
                    className={`snap-start px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition-all shrink-0 ${
                      isActive
                        ? "bg-[#D4AF37] text-[#2E0B14] shadow-sm font-bold"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Responsive Bottom Demo CTA Bar */}
      <DemoBottomCtaBar
        occasion="wedding"
        href={`/dashboard/create?occasion=wedding&collection=${activeSlug}`}
        label="Customize Invitation"
        tone="royal"
      />
    </>
  );
};
