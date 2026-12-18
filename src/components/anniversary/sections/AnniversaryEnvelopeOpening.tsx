"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, ArrowRight } from "lucide-react";
import { AnniversaryEnvelopeConfig } from "@/types/website";

interface Props {
  config?: AnniversaryEnvelopeConfig;
  recipientName: string;
  senderName: string;
  onOpen: () => void;
  isOpen: boolean;
}

export function AnniversaryEnvelopeOpening({
  config,
  recipientName,
  senderName,
  onOpen,
  isOpen,
}: Props) {
  const [isOpening, setIsOpening] = useState(false);
  const [hasSkipped, setHasSkipped] = useState(false);

  const displayRecipient = config?.recipientName || recipientName || "My Love";
  const displaySender = config?.senderName || senderName || "Forever Yours";
  const headline = config?.headline || "A Celebration of Our Love";
  const teaserText = config?.teaserText || "Every love story is beautiful, but ours is my absolute favourite.";
  const buttonText = config?.buttonText || "Open Your Surprise";
  const sealInitial = config?.waxSealInitial || displayRecipient.charAt(0).toUpperCase() || "❤️";

  const handleOpenClick = () => {
    if (isOpening || isOpen) return;
    setIsOpening(true);

    // Subtle audio chime
    try {
      if (typeof window !== "undefined" && (window as any).AudioContext) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.3); // E5
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.6); // G5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
      }
    } catch {}

    setTimeout(() => {
      onOpen();
    }, 1100);
  };

  const handleSkip = () => {
    setHasSkipped(true);
    onOpen();
  };

  if (isOpen || hasSkipped) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-50 flex items-center justify-center px-3.5 pt-16 pb-20 sm:p-6 bg-gradient-to-b from-[#FFF5F6] via-[#FAF6F0] to-[#FFF0F2] overflow-y-auto overflow-x-hidden"
      >
        {/* Soft Floating Rose Petals / Stardust Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-rose-300/40 select-none text-sm"
              initial={{
                x: `${(i * 9 + 4) % 100}vw`,
                y: "-10vh",
                rotate: 0,
                opacity: 0.2 + (i % 4) * 0.15,
              }}
              animate={{
                y: "110vh",
                x: `${((i * 9 + 4) % 100) + (i % 2 === 0 ? 8 : -8)}vw`,
                rotate: 360,
              }}
              transition={{
                duration: 12 + (i % 6) * 3,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.8,
              }}
            >
              🌸
            </motion.div>
          ))}
        </div>

        {/* Top-Right Quick Skip Button */}
        <div className="absolute top-3.5 right-3.5 sm:top-6 sm:right-6 z-30">
          <button
            type="button"
            onClick={handleSkip}
            className="px-3.5 py-2 min-h-[40px] rounded-full text-xs font-serif font-medium text-[#6B2D38] hover:text-[#3D262A] bg-white/95 hover:bg-white backdrop-blur-md border border-[#E8B4B8]/60 shadow-sm transition-all flex items-center gap-1.5"
            aria-label="Skip envelope animation to main story"
          >
            <span>Skip to Story</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* 3D Envelope Container */}
        <div className="relative w-full max-w-[440px] sm:max-w-lg mx-auto flex flex-col items-center my-auto">
          {/* Subtle Glow Behind Envelope */}
          <div className="absolute -inset-4 bg-gradient-to-r from-[#E8B4B8]/20 via-[#C46879]/15 to-[#E8B4B8]/20 rounded-3xl blur-2xl -z-10" />

          {/* Envelope Card */}
          <motion.div
            initial={{ scale: 0.94, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 180 }}
            className="relative w-full min-h-[370px] sm:min-h-[410px] bg-[#FFF5F6] rounded-2xl border border-[#E8B4B8]/90 shadow-2xl shadow-[#6B2D38]/15 overflow-hidden flex flex-col justify-between p-4 sm:p-7"
            style={{
              boxShadow: "0 25px 50px -12px rgba(107, 45, 56, 0.18), 0 0 0 1px rgba(232, 180, 184, 0.6)",
            }}
          >
            {/* Subtle Background Top Flap Accents (placed cleanly behind card content so text is never covered) */}
            <motion.div
              animate={isOpening ? { rotateX: -140, opacity: 0.2 } : { rotateX: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "top center" }}
              className="absolute inset-x-0 top-0 h-20 sm:h-24 bg-gradient-to-b from-[#FAF0F2] via-[#FFF5F6]/90 to-[#FCE8EB]/70 border-b border-[#E8B4B8]/40 [clip-path:polygon(0_0,100%_0,50%_100%)] z-0 pointer-events-none"
            />

            {/* Top Header Row: Pill Title + Unclipped Vintage Postmark Stamp */}
            <div className="relative z-10 flex items-start justify-between gap-2 pt-0.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-[#E8B4B8]/70 text-[#5B212C] text-[11px] font-medium tracking-wide shadow-2xs max-w-[calc(100%-68px)]">
                <Sparkles size={12} className="text-[#C46879] shrink-0" />
                <span className="leading-snug text-left">{headline}</span>
              </div>

              <div className="shrink-0 rotate-6 opacity-85" aria-hidden="true">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-[#C46879]/75 bg-white/75 flex flex-col items-center justify-center p-1 text-center shadow-2xs">
                  <span className="text-[7px] font-mono tracking-wider text-[#6B2D38] uppercase leading-none">
                    ANNIV.
                  </span>
                  <Heart size={12} className="text-[#C46879] fill-[#C46879]/35 my-0.5" />
                  <span className="text-[6.5px] font-mono text-[#6B2D38] leading-tight">
                    FOREVER
                  </span>
                </div>
              </div>
            </div>

            {/* Inside Content Preview (Always above subtle background flap) */}
            <div className="relative z-10 text-center my-auto py-4 px-1">
              <motion.div
                animate={isOpening ? { y: -20, opacity: 0 } : { y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-3"
              >
                <div>
                  <p className="text-[11px] uppercase font-mono tracking-widest text-[#9E394C] font-semibold">
                    Personalised For
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D181C] tracking-tight mt-1 break-words">
                    {displayRecipient}
                  </h2>
                </div>

                <p className="text-xs sm:text-sm font-serif italic text-[#5B212C] max-w-[290px] sm:max-w-xs mx-auto leading-relaxed">
                  &ldquo;{teaserText}&rdquo;
                </p>

                <p className="text-[11px] font-mono text-[#6B2D38]/85">
                  With all my love, <span className="font-semibold text-[#2D181C]">{displaySender}</span>
                </p>
              </motion.div>

              {/* Emerging Letter on opening */}
              {isOpening && (
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-[#FAF6F0] rounded-xl border border-[#E8B4B8] shadow-lg z-20"
                >
                  <Sparkles className="w-8 h-8 text-[#C46879] animate-spin" />
                  <p className="mt-2 font-serif text-sm font-semibold text-[#6B2D38]">
                    Unfolding Our Memories...
                  </p>
                </motion.div>
              )}
            </div>

            {/* Wax Seal Center Button */}
            <div className="relative z-20 flex flex-col items-center pt-1 pb-0.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOpenClick}
                disabled={isOpening}
                className="relative group flex items-center justify-center min-w-[44px] min-h-[44px]"
                aria-label="Open anniversary envelope"
              >
                {/* Wax Seal Medallion */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#8C3A49] via-[#6B2D38] to-[#4A1D25] border-2 border-[#E8B4B8] shadow-xl shadow-[#6B2D38]/40 flex items-center justify-center text-white transition-all group-hover:shadow-[#C46879]/50">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-amber-200/40 flex items-center justify-center font-serif font-bold text-sm sm:text-base text-rose-100 shadow-inner">
                    {sealInitial}
                  </div>
                </div>

                {/* Pulse Ring */}
                <div className="absolute -inset-1 rounded-full bg-[#C46879]/20 animate-ping pointer-events-none" />
              </motion.button>

              <button
                type="button"
                onClick={handleOpenClick}
                disabled={isOpening}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-serif font-semibold text-[#5B212C] hover:text-[#2D181C] transition-colors py-1.5 px-3"
              >
                <span>{buttonText}</span>
                <Heart size={12} className="text-[#C46879] fill-[#C46879]" />
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
