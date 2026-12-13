"use client";

import React from "react";
import Image from "next/image";

interface ElvaAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  priority?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { px: 32, cls: "w-8 h-8" },
  md: { px: 42, cls: "w-[42px] h-[42px]" },
  lg: { px: 54, cls: "w-[54px] h-[54px]" },
  xl: { px: 60, cls: "w-[60px] h-[60px]" },
} as const;

export function ElvaAvatar({
  size = "md",
  priority = false,
  className = "",
}: ElvaAvatarProps) {
  const { px, cls } = SIZE_MAP[size];

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 bg-[#FAF1F0] border-2 border-[#E7C68C] shadow-xs select-none ${cls} ${className}`}
    >
      <Image
        src="/images/elva-avatar.webp"
        alt="Elva — Your Personal Gifting Companion"
        width={px}
        height={px}
        sizes={`${px}px`}
        priority={priority}
        draggable={false}
        className="w-full h-full object-cover object-[50%_18%]"
      />
    </div>
  );
}
