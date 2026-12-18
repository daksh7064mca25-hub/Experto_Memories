"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { createDemoProject } from "@/config/demo-project";
import { ApologyRenderer } from "@/components/apology/ApologyRenderer";
import { ApologyThemeId } from "@/types/website";
import { THEMES } from "@/config/themes";
import { DemoBottomCtaBar } from "@/components/navigation/DemoBottomCtaBar";
import {
  Sparkles,
  RotateCcw,
  Palette,
  ArrowLeft,
  Gift,
} from "lucide-react";

interface Props {
  initialTheme?: ApologyThemeId;
  isEmbedded?: boolean;
}

export function DemoExperience({ initialTheme = "cotton-candy", isEmbedded = false }: Props) {
  const [theme, setTheme] = useState<ApologyThemeId>(initialTheme);
  const [demoKey, setDemoKey] = useState<number>(0);
  const [isInIframe, setIsInIframe] = useState<boolean>(isEmbedded);
  const [isBannerMinimized, setIsBannerMinimized] = useState<boolean>(false);

  // Detect iframe embedding on mount & reset demo session storage
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const inIframe = window.self !== window.top;
        setIsInIframe(inIframe || isEmbedded);
      } catch {
        setIsInIframe(true);
      }
    });

    // Reset demo coupons on new session mount so experience is always fresh
    try {
      localStorage.removeItem("em_redeemed_coupons");
      localStorage.removeItem("em_redeemed_coupons_demo-apology");
    } catch {}
  }, [isEmbedded]);

  const handleResetDemo = () => {
    try {
      localStorage.removeItem("em_redeemed_coupons");
      localStorage.removeItem("em_redeemed_coupons_demo-apology");
    } catch {}
    setDemoKey((prev) => prev + 1);
  };

  const projectData = createDemoProject(theme);

  return (
    <div data-demo-page="true" className="relative min-h-screen w-full flex flex-col overflow-x-hidden font-sans">
      {/* 1. CLEARLY IDENTIFIABLE DEMO MODE HEADER / FLOATING PILL */}
      <aside
        aria-label="ExpertoMemories Sample Demo Mode"
        className="sticky top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-rose-200/80 shadow-md transition-all duration-300"
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Demo Identity Badge */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-serif font-bold text-[11px] bg-rose-500 text-white shadow-sm shrink-0">
              <Sparkles size={12} className="text-amber-200" />
              <span>SAMPLE DEMO</span>
            </span>

            <div className="hidden sm:flex flex-col">
              <span className="font-semibold text-rose-950 text-xs">
                ExpertoMemories Preview Experience
              </span>
              <span className="text-[11px] text-rose-700/80">
                Fictional sample: Maya &amp; Daniel • Product: &ldquo;A Little Sorry, A Lot of Love&rdquo;
              </span>
            </div>
          </div>

          {/* Controls: Theme Switcher, Reset & Customize */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 max-w-full">
            {/* Back to Store Link */}
            <Link
              href="/#products"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-rose-200 text-stone-700 hover:bg-rose-50 transition-colors shadow-sm shrink-0"
              title="Return to Gifts Catalog"
            >
              <ArrowLeft size={12} />
              <span className="hidden md:inline">Back to Gifts</span>
            </Link>

            {/* Theme selector */}
            <div className="flex items-center gap-1 bg-rose-50/80 border border-rose-200/80 px-2 py-1 rounded-xl max-w-[140px] sm:max-w-none">
              <Palette size={12} className="text-rose-500 shrink-0" />
              <label htmlFor="demo-theme-select" className="sr-only">Choose Theme</label>
              <select
                id="demo-theme-select"
                value={theme}
                onChange={(e) => setTheme(e.target.value as ApologyThemeId)}
                className="bg-transparent text-rose-900 font-serif font-semibold text-[11px] sm:text-xs focus:outline-none cursor-pointer truncate max-w-full"
              >
                <option value="cotton-candy">Cotton Candy</option>
                <option value="lavender-dreams">Lavender Dreams</option>
                <option value="peachy-love">Peachy Love</option>
                <option value="midnight-hearts">Midnight Hearts</option>
              </select>
            </div>

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors shadow-sm active:scale-95 shrink-0"
              title="Reset envelope, coupons, and interactive choices to initial state"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            {/* Customize Call to Action */}
            <Link
              href="/dashboard/create?occasion=apology"
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-serif font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-sm transition-transform hover:scale-105 shrink-0"
            >
              <Gift size={12} />
              <span>Customize</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* 2. REUSABLE WEBSITE RENDERER ENGINE */}
      <main className="flex-1 w-full" key={demoKey}>
        <ApologyRenderer project={projectData} previewMode={false} />
      </main>

      {/* 3. RESPONSIVE BOTTOM DEMO CTA BAR */}
      <DemoBottomCtaBar
        occasion="apology"
        href="/dashboard/create?occasion=apology"
        label="Customize Gift"
        tone="rose"
      />

      {/* 4. NOSCRIPT & FALLBACK IF BROWSERS BLOCK EMBEDDED IFRAMES */}
      <noscript>
        <div className="p-6 bg-pink-50 border-t border-rose-300 text-center text-rose-900">
          <p className="font-serif font-bold text-lg mb-2">ExpertoMemories Interactive Apology Demo</p>
          <p className="text-sm mb-4">
            If your browser does not support interactive scripts inside embedded views, please open the full demo directly:
          </p>
          <a
            href="/demo/apology"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-2.5 rounded-full font-bold text-sm bg-rose-500 text-white"
          >
            Open Interactive Demo in New Tab
          </a>
        </div>
      </noscript>

      {/* 5. DEMO CONTROLS BAR */}
      <footer className="w-full bg-white/80 backdrop-blur-sm border-t border-rose-200/60 pt-4 pb-24 sm:pb-6 px-4 text-center text-xs text-stone-500 select-none font-sans">
        <div className="flex items-center justify-center gap-4 text-xs font-semibold text-rose-600 mb-1">
          <button type="button" onClick={handleResetDemo} className="hover:underline flex items-center gap-1">
            <RotateCcw size={11} /> Reset Sample
          </button>
          <span>•</span>
          <Link href="/dashboard/create?occasion=apology" className="hover:underline flex items-center gap-1">
            <Gift size={11} /> Customize Now
          </Link>
          <span>•</span>
          <Link href="/#products" className="hover:underline flex items-center gap-1">
            <ArrowLeft size={11} /> Back to Catalog
          </Link>
        </div>
        <p className="text-[11px] text-stone-400">
          Fictional Sample Preview
        </p>
      </footer>
    </div>
  );
}

