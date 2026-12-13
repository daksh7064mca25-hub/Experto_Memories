"use client";

import React, { useEffect, useRef } from "react";
import { ChevronLeft, Minus, RotateCcw, Sparkles, X } from "lucide-react";
import { ElvaChatMessage, ElvaQuickReply } from "@/lib/elva/types";
import { ElvaAvatar } from "./ElvaAvatar";
import { ElvaMessage } from "./ElvaMessage";
import { ElvaQuickReplies } from "./ElvaQuickReplies";

interface ElvaChatPanelProps {
  isOpen: boolean;
  contextBadge: string;
  messages: ElvaChatMessage[];
  replies: ElvaQuickReply[];
  canGoBack: boolean;
  onSelectReply: (reply: ElvaQuickReply) => void;
  onNavigate: (href: string) => void;
  onBack: () => void;
  onRestart: () => void;
  onMinimise: () => void;
  onClose: () => void;
}

export function ElvaChatPanel({
  isOpen,
  contextBadge,
  messages,
  replies,
  canGoBack,
  onSelectReply,
  onNavigate,
  onBack,
  onRestart,
  onMinimise,
  onClose,
}: ElvaChatPanelProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Scroll to bottom smoothly when new messages arrive
  useEffect(() => {
    if (!isOpen || !scrollContainerRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scrollContainerRef.current.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [isOpen, messages.length, replies.length]);

  // Escape key closes panel
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Subtle mobile backdrop scrim for comfortable click-outside dismissal */}
      <div
        aria-hidden="true"
        onClick={onMinimise}
        className="sm:hidden fixed inset-0 z-[64] bg-[#211715]/30 backdrop-blur-[1px]"
      />

      <section
        role="dialog"
        aria-label="ELVA — Your Personal Gifting Companion"
        aria-modal="false"
        className="fixed inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-6 sm:right-6 z-[65] w-auto sm:w-[398px] max-w-[calc(100vw-20px)] sm:max-w-[calc(100vw-48px)] max-h-[82dvh] sm:h-[min(610px,calc(100dvh-48px))] flex flex-col rounded-[26px] bg-[#FAF1F0] border border-[#E7C68C] shadow-2xl shadow-[#792B49]/25 overflow-hidden font-sans"
      >
        {/* Header */}
        <header className="bg-gradient-to-r from-[#792B49] via-[#863253] to-[#68233E] text-[#FAF1F0] px-4 py-3.5 border-b border-[#E7C68C]/35 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <ElvaAvatar size="md" priority className="border-[#E7C68C]" />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#792B49]"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-serif font-bold text-base tracking-wide text-[#FAF1F0] leading-none shrink-0">
                  ELVA
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E7C68C]/20 border border-[#E7C68C]/40 text-[#E7C68C] text-[9px] font-semibold uppercase tracking-wider leading-none whitespace-nowrap">
                  <Sparkles size={8} aria-hidden="true" />
                  <span>{contextBadge}</span>
                </span>
              </div>
              <p className="text-[11px] text-[#FAF1F0]/90 truncate mt-1">
                Your Personal Gifting Companion
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {canGoBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back to previous step"
                title="Back"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#FAF1F0]/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart conversation"
              title="Restart conversation"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#FAF1F0]/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onMinimise}
              aria-label="Minimise Elva"
              title="Minimise"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#FAF1F0]/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close Elva"
              title="Close"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#FAF1F0]/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Message History & Replies */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-3.5 sm:px-4 py-4 space-y-4 overscroll-contain"
        >
          {messages.map((msg) => (
            <ElvaMessage key={msg.id} message={msg} onNavigate={onNavigate} />
          ))}

          {/* Current Guided Replies */}
          <div className="pt-1">
            <ElvaQuickReplies replies={replies} onSelect={onSelectReply} />
          </div>
        </div>

        {/* Footer Attribution */}
        <footer className="px-4 py-2 bg-white/95 border-t border-[#D9A6B5]/35 flex items-center justify-between text-[10px] text-[#792B49]/85 shrink-0">
          <span className="font-medium">ELVA &bull; By ExpertoMemories</span>
          <button
            type="button"
            onClick={onRestart}
            className="font-semibold text-[#792B49] hover:underline cursor-pointer"
          >
            Main Menu
          </button>
        </footer>
      </section>
    </>
  );
}
