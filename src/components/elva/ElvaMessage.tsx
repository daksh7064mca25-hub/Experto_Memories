"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { ElvaChatMessage } from "@/lib/elva/types";
import { ElvaAvatar } from "./ElvaAvatar";

interface ElvaMessageProps {
  message: ElvaChatMessage;
  onNavigate: (href: string) => void;
}

export function ElvaMessage({ message, onNavigate }: ElvaMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[84%] rounded-2xl rounded-br-md bg-[#792B49] text-[#FAF1F0] px-3.5 py-2.5 text-[13px] font-sans leading-relaxed shadow-xs">
          {message.text}
        </div>
      </div>
    );
  }

  const rec = message.recommendation;

  return (
    <div className="flex items-start gap-2.5">
      <ElvaAvatar size="sm" className="mt-0.5 border border-[#E7C68C]" />
      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="rounded-2xl rounded-tl-md bg-white border border-[#D9A6B5]/45 px-3.5 py-3 text-[13px] font-sans text-[#2B1B17] leading-relaxed shadow-2xs whitespace-pre-line break-words">
          {message.text}

          {message.links && message.links.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-[#FAF1F0] flex flex-wrap gap-2">
              {message.links.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => onNavigate(link.href)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#792B49] hover:text-[#581C34] underline underline-offset-2 cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {rec && (
          <div className="rounded-2xl bg-gradient-to-br from-white via-[#FAF1F0]/80 to-[#FAF1F0] border border-[#E7C68C] p-3.5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#792B49]/10 text-[#792B49] text-[10px] font-sans font-bold uppercase tracking-wider">
                <Sparkles size={10} className="text-[#792B49]" aria-hidden="true" />
                <span>{rec.occasionLabel}</span>
              </span>
            </div>

            <div>
              <h4 className="font-serif text-sm sm:text-[15px] font-bold text-[#792B49] leading-snug">
                {rec.title}
              </h4>
              <p className="text-xs text-[#4A3735] leading-relaxed mt-1">
                {rec.reason}
              </p>
            </div>

            {rec.highlights.length > 0 && (
              <ul className="space-y-1 pt-0.5">
                {rec.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5 text-[11px] text-[#574240] leading-snug">
                    <CheckCircle2 size={12} className="text-[#792B49] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col xs:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(rec.createUrl)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#792B49] hover:bg-[#5E1F38] text-[#FAF1F0] text-xs font-sans font-bold transition-colors min-h-[44px] sm:min-h-[38px] cursor-pointer"
              >
                <span>Create Gift</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(rec.demoUrl)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#FAF1F0] text-[#792B49] border border-[#D9A6B5] text-xs font-sans font-semibold transition-colors min-h-[44px] sm:min-h-[38px] cursor-pointer"
              >
                <span>View Demo</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
