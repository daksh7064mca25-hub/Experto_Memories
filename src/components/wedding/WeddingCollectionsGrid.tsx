"use client";

import React, { useState, useMemo } from "react";
import { CatalogueTemplate } from "@/config/catalog";
import { WeddingStationeryCard } from "./WeddingStationeryCard";
import { Sparkles, Filter, Check } from "lucide-react";

interface Props {
  templates: CatalogueTemplate[];
  weddingPrice?: number;
  weddingOriginalPrice?: number;
}

type CulturalFilter =
  | "all"
  | "luxury"
  | "royal"
  | "hindu"
  | "punjabi"
  | "muslim"
  | "christian"
  | "destination";

const FILTER_TABS: { id: CulturalFilter; label: string; count?: number }[] = [
  { id: "all", label: "All Collections" },
  { id: "luxury", label: "Luxury Wedding" },
  { id: "royal", label: "Royal Rajwada" },
  { id: "hindu", label: "Traditional Hindu & Vedic" },
  { id: "punjabi", label: "Punjabi Shahi" },
  { id: "muslim", label: "Muslim Noor-e-Nikah" },
  { id: "christian", label: "Christian Matrimony" },
  { id: "destination", label: "Destination & Coastal" },
];

export function WeddingCollectionsGrid({ templates, weddingPrice, weddingOriginalPrice }: Props) {
  const [activeFilter, setActiveFilter] = useState<CulturalFilter>("all");

  const filteredTemplates = useMemo(() => {
    if (activeFilter === "all") return templates;

    return templates.filter((t) => {
      const slug = t.slug.toLowerCase();
      const title = t.title.toLowerCase();

      switch (activeFilter) {
        case "luxury":
          return (
            (slug.includes("luxury-wedding") ||
              slug === "luxury" ||
              slug.includes("couture") ||
              title.toLowerCase().includes("luxury wedding")) &&
            !slug.includes("destination")
          );
        case "royal":
          return slug.includes("royal") || slug.includes("rajwada") || title.includes("royal");
        case "hindu":
          return slug.includes("hindu") || slug.includes("vivah") || slug.includes("vedic") || title.includes("hindu");
        case "punjabi":
          return slug.includes("punjabi") || title.includes("punjabi");
        case "muslim":
          return slug.includes("muslim") || slug.includes("nikah") || title.includes("muslim") || title.includes("nikah");
        case "christian":
          return slug.includes("christian") || title.includes("christian");
        case "destination":
          return slug.includes("destination") || slug.includes("coastal") || title.includes("destination");
        default:
          return true;
      }
    });
  }, [templates, activeFilter]);

  return (
    <div className="w-full">
      {/* Cultural Filter Tabs Bar */}
      <div className="mb-10">
        <div className="relative w-full">
          <div className="w-full max-w-full overflow-x-auto pb-2 no-scrollbar px-2">
            <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE3D9] shadow-xs w-max min-w-full justify-start pr-12">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-serif font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                      isActive
                        ? "bg-[#541D2B] text-[#FAF7F2] shadow-xs"
                        : "text-stone-700 hover:text-[#541D2B] hover:bg-white/80"
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent"
          />
        </div>
        <p className="mt-1.5 text-center text-[11px] font-sans text-stone-600">
          Scroll or swipe collections for Punjabi, Nikah, Christian &amp; Destination &rarr;
        </p>
      </div>

      {/* Filter Result Counter */}
      <div className="flex items-center justify-between max-w-7xl mx-auto mb-8 px-2 text-xs font-serif text-stone-500">
        <span>
          Showing <strong className="text-stone-900">{filteredTemplates.length}</strong> bespoke invitation {filteredTemplates.length === 1 ? "suite" : "suites"}
        </span>
        <span className="italic flex items-center gap-1 text-[#C5A36A]">
          <Sparkles size={12} />
          <span>Interactive Opening Ceremony Included</span>
        </span>
      </div>

      {/* Luxury Stationery Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
        {filteredTemplates.map((template) => (
          <WeddingStationeryCard
            key={template.id}
            template={template}
            price={weddingPrice}
            originalPrice={weddingOriginalPrice}
          />
        ))}
      </div>
    </div>
  );
}
