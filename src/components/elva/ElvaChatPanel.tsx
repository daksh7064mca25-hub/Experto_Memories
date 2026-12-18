"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, MessageCircle, Minus, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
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
  onSendFreeText: (text: string) => void;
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
  onSendFreeText,
  onNavigate,
  onBack,
  onRestart,
  onMinimise,
  onClose,
}: ElvaChatPanelProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [draftInput, setDraftInput] = useState("");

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
              <p className="text-[11px] text-[#FAF1F0]/90 leading-snug mt-1">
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

        {/* Free-Text Question Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draftInput.trim()) return;
            onSendFreeText(draftInput);
            setDraftInput("");
          }}
          className="px-3.5 py-2.5 bg-white border-t border-[#D9A6B5]/35 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={draftInput}
            onChange={(e) => setDraftInput(e.target.value)}
            placeholder="Ask about pricing, weddings, UPI..."
            aria-label="Ask Elva a question"
            className="flex-1 min-w-0 px-3 py-2 rounded-full bg-[#FAF1F0] border border-[#D9A6B5]/50 text-xs text-[#211715] placeholder:text-[#792B49]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#792B49]"
          />
          <button
            type="submit"
            aria-label="Send message to Elva"
            className="w-9 h-9 rounded-full bg-[#792B49] hover:bg-[#5E2038] text-[#FAF1F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Send size={14} aria-hidden="true" />
          </button>
        </form>

        {/* Footer Attribution & WhatsApp / Concierge Handoff */}
        <footer className="px-4 py-2 bg-white/95 border-t border-[#D9A6B5]/25 flex items-center justify-between gap-2 text-[10px] text-[#792B49]/85 shrink-0">
          <span className="font-medium truncate">ELVA &bull; ExpertoMemories</span>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={
                isConfiguredValue(BUSINESS_IDENTITY.whatsAppNumberDigits)
                  ? `https://wa.me/${BUSINESS_IDENTITY.whatsAppNumberDigits}?text=${encodeURIComponent("Hi ExpertoMemories! I have a question about creating a digital gift website.")}`
                  : `mailto:${BUSINESS_IDENTITY.supportEmail}?subject=${encodeURIComponent("ExpertoMemories Concierge Inquiry")}`
              }
              target={isConfiguredValue(BUSINESS_IDENTITY.whatsAppNumberDigits) ? "_blank" : undefined}
              rel={isConfiguredValue(BUSINESS_IDENTITY.whatsAppNumberDigits) ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1 font-semibold text-[#792B49] hover:underline"
            >
              <MessageCircle size={11} aria-hidden="true" />
              <span>{isConfiguredValue(BUSINESS_IDENTITY.whatsAppNumberDigits) ? "WhatsApp" : "Email Us"}</span>
            </a>
            <button
              type="button"
              onClick={onRestart}
              className="font-semibold text-[#792B49] hover:underline cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </footer>
      </section>
    </>
  );
}
