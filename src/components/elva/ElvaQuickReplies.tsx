"use client";

import React from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { ElvaQuickReply } from "@/lib/elva/types";

interface ElvaQuickRepliesProps {
  replies: ElvaQuickReply[];
  onSelect: (reply: ElvaQuickReply) => void;
}

export function ElvaQuickReplies({ replies, onSelect }: ElvaQuickRepliesProps) {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested responses">
      {replies.map((reply) => {
        const isPrimary = reply.variant === "primary";
        const isSubtle = reply.variant === "subtle";
        const isNav = reply.action === "navigate";
        const isRestart = reply.action === "restart";

        return (
          <button
            key={reply.id}
            type="button"
            onClick={() => onSelect(reply)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-sans font-semibold leading-snug text-left transition-all duration-150 motion-reduce:transition-none min-h-[44px] sm:min-h-[40px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#792B49] focus-visible:ring-offset-1 active:scale-[0.98] ${
              isPrimary
                ? "bg-[#792B49] text-[#FAF1F0] border border-[#792B49] hover:bg-[#61213A] shadow-sm"
                : isSubtle
                ? "bg-[#FAF1F0] text-[#792B49] border border-[#D9A6B5]/60 hover:border-[#792B49]/60 hover:bg-[#F5E6E4]"
                : "bg-white text-[#2B1B17] border border-[#D9A6B5]/70 hover:border-[#792B49] hover:bg-[#FAF1F0] shadow-2xs"
            }`}
          >
            <span>{reply.label}</span>
            {isNav && <ArrowRight size={13} className="shrink-0 opacity-85" aria-hidden="true" />}
            {isRestart && <RotateCcw size={12} className="shrink-0 opacity-75" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
