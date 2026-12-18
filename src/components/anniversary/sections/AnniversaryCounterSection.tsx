"use client";

import React, { useState, useEffect } from "react";
import { Clock, Heart, Calendar, Award } from "lucide-react";
import { AnniversaryCounterConfig, ThemeId } from "@/types/website";

interface Props {
  config: AnniversaryCounterConfig;
  relationshipStartDate?: string;
  anniversaryDate?: string;
  yearsTogether?: number;
  partner1Name?: string;
  partner2Name?: string;
  theme?: ThemeId;
}

interface TimeElapsed {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  isValid: boolean;
}

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  nextMilestoneTitle: string;
}

const MONTH_NAMES: Record<string, number> = {
  january: 0, jan: 0,
  february: 1, feb: 1,
  march: 2, mar: 2,
  april: 3, apr: 3,
  may: 4,
  june: 5, jun: 5,
  july: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  october: 9, oct: 9,
  november: 10, nov: 10,
  december: 11, dec: 11,
};

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Parses common date formats in LOCAL calendar time without UTC midnight off-by-one shifts.
 */
function parseFlexibleLocalDate(input?: string): Date | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const makeLocalValidDate = (year: number, monthIndex: number, day: number): Date | null => {
    if (year < 1900 || year > 2100 || monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
      return null;
    }
    const candidate = new Date(year, monthIndex, day, 0, 0, 0, 0);
    if (
      candidate.getFullYear() !== year ||
      candidate.getMonth() !== monthIndex ||
      candidate.getDate() !== day
    ) {
      return null;
    }
    return candidate;
  };

  // 1. ISO YYYY-MM-DD (avoid Date("YYYY-MM-DD") UTC midnight trap)
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    return makeLocalValidDate(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }

  // 2. DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    return makeLocalValidDate(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
  }

  // 3. "Month DD, YYYY" or "Month DD YYYY" (with optional ordinal suffix like 14th)
  const mdyMatch = /^([a-zA-Z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,)?\s+(\d{4})$/.exec(trimmed);
  if (mdyMatch) {
    const monthIdx = MONTH_NAMES[mdyMatch[1].toLowerCase()];
    if (monthIdx !== undefined) {
      return makeLocalValidDate(Number(mdyMatch[3]), monthIdx, Number(mdyMatch[2]));
    }
  }

  // 4. "DD Month YYYY" (e.g. "14 October 2021")
  const dMonthYMatch = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-zA-Z]+)(?:,)?\s+(\d{4})$/.exec(trimmed);
  if (dMonthYMatch) {
    const monthIdx = MONTH_NAMES[dMonthYMatch[2].toLowerCase()];
    if (monthIdx !== undefined) {
      return makeLocalValidDate(Number(dMonthYMatch[3]), monthIdx, Number(dMonthYMatch[1]));
    }
  }

  // 5. Fallback native parse only if year is explicit 4-digit
  if (/\d{4}/.test(trimmed)) {
    const fallback = new Date(trimmed);
    if (!isNaN(fallback.getTime())) {
      return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate(), 0, 0, 0, 0);
    }
  }

  return null;
}

function formatReadableDisplayDate(input: string, parsed: Date | null): string {
  if (!input.trim()) return "Add your special date";
  if (!parsed) return input.trim();
  // Format ISO YYYY-MM-DD nicely as "Month D, YYYY"; preserve human-entered style otherwise
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(input.trim())) {
    return parsed.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  return input.trim();
}

function calculateTimeElapsed(dateStr: string | undefined, nowMs: number | null): TimeElapsed {
  const start = parseFlexibleLocalDate(dateStr);
  if (!start) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      isValid: false,
    };
  }

  if (nowMs === null) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      isValid: true,
    };
  }

  const now = new Date(nowMs);
  if (now.getTime() < start.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      isValid: true,
    };
  }

  const diffMs = now.getTime() - start.getTime();
  const totalSecs = Math.floor(diffMs / 1000);
  const totalDays = Math.floor(totalSecs / 86400);

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalDays,
    isValid: true,
  };
}

function buildTargetDateInYear(year: number, monthIndex: number, day: number): Date {
  // Handle Feb 29 anniversaries gracefully in non-leap years
  if (monthIndex === 1 && day === 29 && !isLeapYear(year)) {
    return new Date(year, 1, 28, 0, 0, 0, 0);
  }
  return new Date(year, monthIndex, day, 0, 0, 0, 0);
}

function calculateNextMilestone(
  startStr: string | undefined,
  targetStr: string | undefined,
  nowMs: number | null
): Countdown {
  const startParsed = parseFlexibleLocalDate(startStr);
  const targetParsed = parseFlexibleLocalDate(targetStr);
  const anchor = startParsed || targetParsed;

  if (!anchor || nowMs === null) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isToday: false,
      nextMilestoneTitle: "Next Anniversary Milestone",
    };
  }

  const now = new Date(nowMs);
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  // Month and day come from the explicit Next Anniversary date if valid, otherwise from Relationship Start Date
  const milestoneSource = targetParsed || anchor;
  const targetMonth = milestoneSource.getMonth();
  const targetDay = milestoneSource.getDate();

  let next = buildTargetDateInYear(now.getFullYear(), targetMonth, targetDay);
  if (next.getTime() === todayMidnight.getTime()) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isToday: true,
      nextMilestoneTitle: "Our Anniversary Celebration",
    };
  }

  if (next.getTime() < todayMidnight.getTime()) {
    next = buildTargetDateInYear(now.getFullYear() + 1, targetMonth, targetDay);
  }

  const diffDays = Math.max(
    0,
    Math.round((next.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24))
  );
  const positiveDiff = Math.max(0, next.getTime() - now.getTime());

  return {
    days: diffDays,
    hours: Math.floor((positiveDiff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((positiveDiff / (1000 * 60)) % 60),
    seconds: Math.floor((positiveDiff / 1000) % 60),
    isToday: false,
    nextMilestoneTitle: "Next Anniversary Milestone",
  };
}

export function AnniversaryCounterSection({
  config,
  relationshipStartDate,
  anniversaryDate,
  partner1Name = "Olivia",
  partner2Name = "Liam",
  initialNowMs,
}: Props & { initialNowMs?: number }) {
  const effectiveStartDateStr =
    config.relationshipStartDate !== undefined
      ? config.relationshipStartDate
      : relationshipStartDate ?? anniversaryDate ?? "October 14, 2021";

  const [nowMs, setNowMs] = useState<number | null>(initialNowMs ?? null);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    const rafId = requestAnimationFrame(() => {
      setNowMs(Date.now());
      timer = setInterval(() => {
        setNowMs(Date.now());
      }, 1000);
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (timer) clearInterval(timer);
    };
  }, []);

  const parsedStartDate = parseFlexibleLocalDate(effectiveStartDateStr);
  const displayStartDate = formatReadableDisplayDate(effectiveStartDateStr, parsedStartDate);
  const timeElapsed = calculateTimeElapsed(effectiveStartDateStr, nowMs);
  const annivCountdown = calculateNextMilestone(
    effectiveStartDateStr,
    config.nextAnniversaryDate || anniversaryDate,
    nowMs
  );

  // Structured countdown units: 2x3 on mobile, 3x2 on tablet, 6x1 on desktop
  const counterUnits = [
    { value: timeElapsed.years, label: "Years", isPulse: false },
    { value: timeElapsed.months, label: "Months", isPulse: false },
    { value: timeElapsed.days, label: "Days", isPulse: false },
    { value: timeElapsed.hours, label: "Hours", isPulse: false },
    { value: timeElapsed.minutes, label: "Minutes", isPulse: false },
    { value: timeElapsed.seconds, label: "Seconds", isPulse: true },
  ];

  return (
    <section
      id="anniv-sec-counter"
      suppressHydrationWarning
      className="relative py-12 sm:py-16 md:py-20 px-3.5 sm:px-6 max-w-4xl mx-auto flex flex-col items-center justify-center text-center select-none"
    >
      {/* Decorative Pill */}
      <div className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-serif font-medium bg-white/95 text-[#6B2D38] border border-[#E8B4B8]/70 shadow-xs mb-2.5 sm:mb-3">
        <Clock size={12} className="text-[#C46879] shrink-0" />
        <span>Every Second With You</span>
      </div>

      <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#3D262A] mb-2 sm:mb-2.5">
        {config.headline || "Time Together"}
      </h2>

      <p className="font-serif italic text-xs sm:text-sm md:text-base text-[#6B2D38]/85 max-w-md mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
        {config.subtext ||
          `From the moment our paths crossed to right now — counting every heartbeat shared between ${partner1Name} & ${partner2Name}.`}
      </p>

      {/* Main Warm Ivory Board Container */}
      <div className="w-full max-w-2xl bg-[#FFFDF9]/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-[#E8B4B8] sm:border-2 shadow-xl sm:shadow-2xl shadow-[#6B2D38]/10 mb-4 sm:mb-6">
        {/* Board Header Note: Together Since */}
        <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#FAF6F0] border border-[#E8B4B8]/60 mx-auto mb-4 sm:mb-6 shadow-2xs">
          <Calendar size={13} className="text-[#C46879] shrink-0" />
          <span className="font-serif text-xs sm:text-sm text-[#6B2D38] font-medium tracking-wide">
            {timeElapsed.isValid ? (
              <>
                Together Since <strong className="font-semibold text-[#3D262A]">{displayStartDate}</strong>
              </>
            ) : (
              <strong className="font-semibold text-[#3D262A]">{displayStartDate}</strong>
            )}
          </span>
        </div>

        {/* 6 Statistic Counters: 2 cols on mobile, 3 cols on tablet, 6 cols on desktop */}
        <div
          suppressHydrationWarning
          className="anniv-counter-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3 lg:gap-3.5 mb-4 sm:mb-6"
        >
          {counterUnits.map((u) => (
            <div
              key={u.label}
              className="anniv-counter-unit flex flex-col items-center justify-center py-3 px-2 sm:py-3.5 sm:px-2.5 md:py-4 md:px-2 rounded-xl sm:rounded-2xl bg-white border border-[#E8B4B8]/80 shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span
                suppressHydrationWarning
                className={`block font-serif font-bold text-2xl sm:text-2xl md:text-3xl leading-none tracking-tight mb-1 ${
                  u.isPulse ? "text-[#C46879] animate-pulse" : "text-[#6B2D38]"
                }`}
              >
                {u.value}
              </span>
              <span className="anniv-counter-label block text-[10px] sm:text-[10.5px] md:text-[11px] font-mono uppercase tracking-wider text-[#8C3A49] font-semibold whitespace-nowrap select-none">
                {u.label}
              </span>
            </div>
          ))}
        </div>

        {/* 2 Milestone Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-3.5 sm:pt-4 border-t border-[#E8B4B8]/40">
          {/* Milestone Badge 1: Total Days Together */}
          <div
            suppressHydrationWarning
            className="flex items-center justify-center gap-2 px-3.5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#FFF5F6] border border-[#E8B4B8]/70 text-xs sm:text-[13px] font-serif text-[#3D262A] shadow-2xs"
          >
            <Heart size={14} className="text-[#C46879] fill-[#C46879] shrink-0" />
            <span suppressHydrationWarning className="font-semibold whitespace-nowrap">
              {timeElapsed.totalDays.toLocaleString()} Days Together
            </span>
          </div>

          {/* Milestone Badge 2: Next Milestone Countdown */}
          <div
            suppressHydrationWarning
            className="flex items-center justify-center gap-2 px-3.5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#FAF6F0] border border-[#E8B4B8]/70 text-xs sm:text-[13px] font-serif text-[#3D262A] shadow-2xs"
          >
            <Award size={14} className="text-[#C46879] shrink-0" />
            <span suppressHydrationWarning className="font-semibold whitespace-nowrap">
              {!timeElapsed.isValid
                ? "Enter a valid date above"
                : annivCountdown.isToday
                ? "Happy Anniversary Today! 🥂"
                : `${annivCountdown.days} Days to Next Anniversary`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
