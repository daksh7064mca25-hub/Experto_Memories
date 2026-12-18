"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { ElvaAvatar } from "./ElvaAvatar";

interface ElvaFloatingButtonProps {
  isOpen: boolean;
  isEditorRoute: boolean;
  showIntroBubble: boolean;
  introText: string;
  onOpen: () => void;
  onDismissIntro: () => void;
}

export function ElvaFloatingButton({
  isOpen,
  isEditorRoute,
  showIntroBubble,
  introText,
  onOpen,
  onDismissIntro,
}: ElvaFloatingButtonProps) {
  const pathname = usePathname();
  const [isScrollingMobile, setIsScrollingMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (window.innerWidth >= 640) return;
      setIsScrollingMobile(true);
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsScrollingMobile(false), 650);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  if (isOpen) return null;
  const isDemoRoute = pathname?.startsWith("/demo");

  return (
    <div
      className={`fixed right-3 sm:right-6 flex flex-col items-end gap-2.5 pointer-events-none transition-all duration-200 ${
        isDemoRoute ? "hidden sm:flex" : ""
      } ${
        isScrollingMobile
          ? "opacity-0 scale-75 translate-y-2 sm:opacity-100 sm:scale-100 sm:translate-y-0"
          : "opacity-100 scale-100 translate-y-0"
      } ${
        isEditorRoute
          ? "bottom-[74px] lg:bottom-6 z-[35]"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 z-[38]"
      }`}
    >
      {/* Subtle one-time session greeting pill (compact, desktop-only to avoid mobile hero/CTA overlap) */}
      {showIntroBubble && introText && (
        <div
          role="status"
          className="pointer-events-auto hidden sm:flex items-center gap-1.5 max-w-[205px] rounded-full bg-white/95 backdrop-blur-sm border border-[#E7C68C] px-3 py-1.5 shadow-lg shadow-[#792B49]/12 animate-fadeIn motion-reduce:animate-none"
        >
          <button
            type="button"
            onClick={onOpen}
            className="text-left text-[11px] font-sans font-medium text-[#792B49] leading-tight truncate hover:underline cursor-pointer"
          >
            {introText}
          </button>
          <button
            type="button"
            onClick={onDismissIntro}
            aria-label="Dismiss Elva introduction"
            className="w-5 h-5 -mr-1 rounded-full text-[#792B49]/70 hover:text-[#792B49] hover:bg-[#D9A6B5]/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Circular Floating Launcher Button */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open Elva, Your Personal Gifting Companion"
        aria-expanded={isOpen}
        className="pointer-events-auto group relative flex items-center justify-center rounded-full p-0.5 bg-gradient-to-br from-[#792B49] via-[#92385B] to-[#792B49] shadow-xl shadow-[#792B49]/30 ring-2 ring-[#E7C68C]/85 hover:ring-[#E7C68C] hover:scale-105 active:scale-95 transition-all duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[#E7C68C] cursor-pointer"
      >
        <ElvaAvatar size="lg" priority className="sm:w-[60px] sm:h-[60px] border-[#E7C68C]" />

        {/* Subtle Champagne Gold Companion Sparkle Pill */}
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-0.5 w-5 h-5 rounded-full bg-[#792B49] border border-[#E7C68C] text-[#E7C68C] flex items-center justify-center shadow-sm"
        >
          <Sparkles size={10} />
        </span>

        {/* Subtle label chip on desktop hover */}
        <span
          aria-hidden="true"
          className="hidden sm:flex items-center gap-1.5 absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-[#792B49] text-[#FAF1F0] border border-[#E7C68C]/70 text-[11px] font-sans font-semibold whitespace-nowrap shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 motion-reduce:transition-none pointer-events-none"
        >
          <span className="text-[#E7C68C] font-serif font-bold tracking-wide">ELVA</span>
          <span className="opacity-85">&bull; Gifting Companion</span>
        </span>
      </button>
    </div>
  );
}
