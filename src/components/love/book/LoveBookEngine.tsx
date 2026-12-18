"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  List,
  BookOpen,
  X,
  RotateCcw,
} from "lucide-react";
import { ThemeConfig } from "@/config/themes";
import { WebsiteProjectData } from "@/types/website";
import { playPageTurnSound, playBookOpenSound } from "./utils/sound";
import { LoveBookCover } from "./chapters/LoveBookCover";
import { LoveBookChapterBegan } from "./chapters/LoveBookChapterBegan";
import { LoveBookChapterMemories } from "./chapters/LoveBookChapterMemories";
import { LoveBookChapterLetter } from "./chapters/LoveBookChapterLetter";
import { LoveBookChapterReasons } from "./chapters/LoveBookChapterReasons";
import { LoveBookChapterGame } from "./chapters/LoveBookChapterGame";
import { LoveBookChapterSurprise } from "./chapters/LoveBookChapterSurprise";
import { LoveBookChapterSong } from "./chapters/LoveBookChapterSong";
import { LoveBookChapterEnding } from "./chapters/LoveBookChapterEnding";
import { LoveBookBackCover } from "./chapters/LoveBookBackCover";
import {
  CurvedPageTurnOverlay,
  CurvedPageTurnHandle,
  CurvedTurnConfig,
} from "./CurvedPageTurnOverlay";

export interface LoveBookEngineProps {
  project: WebsiteProjectData;
  theme: ThemeConfig;
  previewMode?: boolean;
  viewport?: "mobile" | "desktop";
}

interface TurnState {
  uid: number;
  dir: "next" | "prev";
  fromPage: number;
  toPage: number;
  frontIdx: number | null;
  backIdx: number | null;
  baseLeftIdx: number | null;
  baseRightIdx: number | null;
  mode: "hover" | "drag" | "animate";
  overlayConfig: CurvedTurnConfig;
}

const TOTAL_PAGES = 10; // 0..9

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function normalizeSpreadIndex(page: number, isMobile: boolean): number {
  const p = clamp(page, 0, 9);
  if (isMobile) return p;
  if (p === 0) return 0;
  if (p >= 9) return 9;
  return p % 2 === 1 ? p : p - 1;
}

function getDesktopSpreadPair(page: number): [number | null, number | null] {
  if (page === 0) return [null, 0];
  if (page >= 9) return [9, null];
  const left = page % 2 === 1 ? page : page - 1;
  return [left, left + 1];
}

function getNeighborTarget(page: number, dir: "next" | "prev", isMobile: boolean): number | null {
  if (isMobile) {
    if (dir === "next") return page < 9 ? page + 1 : null;
    return page > 0 ? page - 1 : null;
  }
  const cur = normalizeSpreadIndex(page, false);
  if (dir === "next") {
    if (cur === 0) return 1;
    if (cur >= 9) return null;
    return cur + 2 >= 9 ? 9 : cur + 2;
  } else {
    if (cur <= 0) return null;
    if (cur === 1) return 0;
    if (cur >= 9) return 7;
    return cur - 2;
  }
}

export function LoveBookEngine({
  project,
  theme,
  viewport,
}: LoveBookEngineProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showToc, setShowToc] = useState(false);
  const [isMobile, setIsMobile] = useState(viewport === "mobile");
  const [dims, setDims] = useState<{ pageW: number; pageH: number }>(() =>
    viewport === "mobile" ? { pageW: 320, pageH: 480 } : { pageW: 440, pageH: 600 }
  );
  const [turnState, setTurnState] = useState<TurnState | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const bookMountRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const overlayRef = useRef<CurvedPageTurnHandle | null>(null);

  const currentPageRef = useRef(currentPage);
  const isMobileRef = useRef(isMobile);
  const dimsRef = useRef(dims);
  const isMutedRef = useRef(isMuted);
  const turnStateRef = useRef<TurnState | null>(turnState);
  const currentProgressRef = useRef(0);
  const cornerBiasRef = useRef(-1);
  const rafRef = useRef<number | null>(null);
  const turnUidRef = useRef(0);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastT: number;
    vx: number;
    lockedAxis: "none" | "x" | "y";
    side: "left" | "right";
    cornerBias: number;
  } | null>(null);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);
  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);
  useEffect(() => {
    dimsRef.current = dims;
  }, [dims]);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);
  useEffect(() => {
    turnStateRef.current = turnState;
  }, [turnState]);

  const recipient = project.recipientName || "My Love";
  const sender = project.senderName || "Forever Yours";

  const getSectionConfig = (type: string) =>
    project.sections?.find((s) => s.type === type && s.enabled !== false)?.config || {};

  const chapterList = [
    { page: 0, title: "Book Cover", label: "Front Cover" },
    { page: 1, title: "Chapter I • Where It All Began", label: "Prologue" },
    { page: 2, title: "Chapter II • Our Little Memories", label: "Memories" },
    { page: 3, title: "Chapter III • A Letter For You", label: "Love Letter" },
    { page: 4, title: "Chapter IV • Things I Love About You", label: "Reasons" },
    { page: 5, title: "Chapter V • Our Fun Side", label: "Love Puzzle" },
    { page: 6, title: "Chapter VI • A Little Surprise", label: "Love Vouchers" },
    { page: 7, title: "Chapter VII • Our Song", label: "Soundtrack" },
    { page: 8, title: "Chapter VIII • Our Story Continues", label: "Ending" },
    { page: 9, title: "Back Cover", label: "Back Cover" },
  ];

  // Responsive size & mobile/desktop spread detection (zero synchronous setState in effect)
  useEffect(() => {
    const measureAndApply = () => {
      const mount = bookMountRef.current;
      const stage = stageRef.current;
      if (!mount || !stage) return;

      const mobilePreviewEl = mount.closest(".is-mobile-preview") as HTMLElement | null;
      const containerEl = mobilePreviewEl || stage;
      const containerW = containerEl ? containerEl.clientWidth : window.innerWidth;

      const mobile =
        viewport === "mobile" ||
        Boolean(mobilePreviewEl) ||
        (viewport !== "desktop" && (containerW < 768 || window.innerWidth < 768));

      let pageW: number;
      let pageH: number;
      if (mobile) {
        const availableW = Math.max(containerW - 24, 260);
        pageW = Math.min(availableW, 356);
        const maxMobileH = Math.max(380, Math.min(430, window.innerHeight - 310));
        pageH = Math.min(Math.round(pageW * 1.42), maxMobileH);
      } else {
        pageW = Math.min(440, Math.max(300, Math.floor((containerW - 16) / 2)));
        const maxDesktopH = Math.max(440, Math.min(540, window.innerHeight - 300));
        pageH = Math.min(Math.round(pageW * (600 / 440)), maxDesktopH);
      }

      setIsMobile((prev) => (prev !== mobile ? mobile : prev));
      setDims((prev) =>
        prev.pageW !== pageW || prev.pageH !== pageH ? { pageW, pageH } : prev
      );
      if (!mobile) {
        setCurrentPage((p) => normalizeSpreadIndex(p, false));
      }
    };

    const rafId = requestAnimationFrame(measureAndApply);
    const obs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureAndApply) : null;
    if (obs && stageRef.current) obs.observe(stageRef.current);
    window.addEventListener("resize", measureAndApply);

    return () => {
      cancelAnimationFrame(rafId);
      if (obs) obs.disconnect();
      window.removeEventListener("resize", measureAndApply);
    };
  }, [viewport]);

  // Cancel any in-flight animation frame on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const buildTurnSession = useCallback(
    (
      dir: "next" | "prev",
      fromPage: number,
      toPage: number,
      initialProgress: number,
      cornerBias: number,
      mode: "hover" | "drag" | "animate"
    ): TurnState => {
      const mobile = isMobileRef.current;
      const { pageW, pageH } = dimsRef.current;

      let frontIdx: number | null = null;
      let backIdx: number | null = null;
      let baseLeftIdx: number | null = null;
      let baseRightIdx: number | null = null;

      if (mobile) {
        if (dir === "next") {
          frontIdx = fromPage;
          backIdx = null;
          baseRightIdx = toPage;
        } else {
          frontIdx = toPage;
          backIdx = null;
          baseRightIdx = fromPage;
        }
      } else {
        const [fromL, fromR] = getDesktopSpreadPair(fromPage);
        const [toL, toR] = getDesktopSpreadPair(toPage);
        if (dir === "next") {
          frontIdx = fromR;
          backIdx = toL;
          baseLeftIdx = fromL;
          baseRightIdx = toR;
        } else {
          frontIdx = toR;
          backIdx = fromL;
          baseLeftIdx = toL;
          baseRightIdx = fromR;
        }
      }

      const frontEl = frontIdx !== null ? pageRefs.current[frontIdx] ?? null : null;
      const backEl = backIdx !== null ? pageRefs.current[backIdx] ?? null : null;
      const isHardCover =
        frontIdx === 0 || backIdx === 0 || frontIdx === 9 || backIdx === 9;

      turnUidRef.current += 1;

      return {
        uid: turnUidRef.current,
        dir,
        fromPage,
        toPage,
        frontIdx,
        backIdx,
        baseLeftIdx,
        baseRightIdx,
        mode,
        overlayConfig: {
          frontEl,
          backEl,
          direction: dir,
          isHardCover,
          isMobile: mobile,
          hasLeftBase: baseLeftIdx !== null,
          hasRightBase: baseRightIdx !== null,
          pageW,
          pageH,
          initialProgress,
          cornerBias,
        },
      };
    },
    []
  );

  const animateTurnTo = useCallback(
    (
      session: TurnState,
      startP: number,
      targetP: number,
      onDonePage: number | null,
      useLinearEaseOut = false,
      durationMsOverride?: number
    ) => {
      stopAnim();

      const dist = Math.abs(targetP - startP);
      if (dist < 0.002) {
        currentProgressRef.current = targetP;
        if (onDonePage !== null) {
          setCurrentPage(onDonePage);
          currentPageRef.current = onDonePage;
        }
        setTurnState(null);
        turnStateRef.current = null;
        return;
      }

      const baseDur = session.overlayConfig.isHardCover ? 920 : 860;
      const durationMs =
        durationMsOverride ?? Math.max(220, Math.round(dist * baseDur));
      const t0 = performance.now();

      const animSession: TurnState = { ...session, mode: "animate" };
      turnStateRef.current = animSession;
      setTurnState(animSession);

      const step = (now: number) => {
        const raw = clamp((now - t0) / durationMs, 0, 1);
        const eased = useLinearEaseOut ? easeOutCubic(raw) : easeInOutCubic(raw);
        const p = startP + (targetP - startP) * eased;
        currentProgressRef.current = p;
        overlayRef.current?.updateCurl(p, cornerBiasRef.current);

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          if (onDonePage !== null) {
            setCurrentPage(onDonePage);
            currentPageRef.current = onDonePage;
          }
          setTurnState(null);
          turnStateRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  const triggerTurn = useCallback(
    (dir: "next" | "prev", cornerBias = -1) => {
      const existing = turnStateRef.current;
      // Guard against overlapping turns while animating
      if (existing?.mode === "animate" || existing?.mode === "drag") return;

      const fromPage = currentPageRef.current;
      const toPage = getNeighborTarget(fromPage, dir, isMobileRef.current);
      if (toPage === null) return;

      cornerBiasRef.current = cornerBias;
      if (fromPage === 0 && dir === "next") {
        playBookOpenSound(isMutedRef.current);
      } else {
        playPageTurnSound(isMutedRef.current);
      }

      // If seamlessly continuing from active hover corner peel, carry progress forward
      if (existing && existing.mode === "hover" && existing.dir === dir) {
        const startP = currentProgressRef.current;
        const targetP = dir === "next" ? 1 : 0;
        animateTurnTo(existing, startP, targetP, toPage, false);
        return;
      }

      const startP = dir === "next" ? 0 : 1;
      const targetP = dir === "next" ? 1 : 0;
      const session = buildTurnSession(dir, fromPage, toPage, startP, cornerBias, "animate");
      currentProgressRef.current = startP;
      animateTurnTo(session, startP, targetP, toPage, false);
    },
    [animateTurnTo, buildTurnSession]
  );

  const handleOpenCover = useCallback(() => {
    if (currentPageRef.current !== 0) return;
    triggerTurn("next", -1);
  }, [triggerTurn]);

  const handleNextPage = useCallback(() => {
    triggerTurn("next", -1);
  }, [triggerTurn]);

  const handlePrevPage = useCallback(() => {
    triggerTurn("prev", -1);
  }, [triggerTurn]);

  const handleTurnToPage = useCallback(
    (targetPage: number) => {
      stopAnim();
      setShowToc(false);
      const mobile = isMobileRef.current;
      const fromPage = currentPageRef.current;
      const dest = normalizeSpreadIndex(targetPage, mobile);
      if (dest === fromPage) return;

      const neighborNext = getNeighborTarget(fromPage, "next", mobile);
      const neighborPrev = getNeighborTarget(fromPage, "prev", mobile);
      if (dest === neighborNext) {
        triggerTurn("next", -1);
        return;
      }
      if (dest === neighborPrev) {
        triggerTurn("prev", -1);
        return;
      }

      // Non-adjacent jump: play a crisp realistic forward/backward page curl into destination
      const dir: "next" | "prev" = dest > fromPage ? "next" : "prev";
      const startP = dir === "next" ? 0 : 1;
      const targetP = dir === "next" ? 1 : 0;
      if (fromPage === 0 && dir === "next") {
        playBookOpenSound(isMutedRef.current);
      } else {
        playPageTurnSound(isMutedRef.current);
      }
      const session = buildTurnSession(dir, fromPage, dest, startP, -1, "animate");
      currentProgressRef.current = startP;
      animateTurnTo(session, startP, targetP, dest, false);
    },
    [animateTurnTo, buildTurnSession, stopAnim, triggerTurn]
  );

  const handleRestartBook = useCallback(() => {
    stopAnim();
    setShowToc(false);
    playPageTurnSound(isMutedRef.current);
    setTurnState(null);
    turnStateRef.current = null;
    setCurrentPage(0);
    currentPageRef.current = 0;
    setResetKey((k) => k + 1);
  }, [stopAnim]);

  // Keyboard Left/Right support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") triggerTurn("next", -1);
      else if (e.key === "ArrowLeft") triggerTurn("prev", -1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerTurn]);

  // -------------------------------------------------------------------------
  // Interactive Mouse Hover Corner Lift, Click, & Drag / Touch Swipe
  // -------------------------------------------------------------------------
  const clearHover = useCallback(() => {
    const cur = turnStateRef.current;
    if (!cur || cur.mode !== "hover") return;
    const restP = cur.dir === "next" ? 0 : 1;
    animateTurnTo(cur, currentProgressRef.current, restP, null, true, 170);
  }, [animateTurnTo]);

  const handlePointerMoveHover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || isMobileRef.current) return;
    if (dragRef.current?.active) return;

    const existing = turnStateRef.current;
    if (existing && (existing.mode === "animate" || existing.mode === "drag")) return;

    const rect = bookMountRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { pageW, pageH } = dimsRef.current;
    const bias = y < pageH * 0.5 ? -1 : 1;

    // Ignore hover curl when hovering directly over interactive button
    const target = e.target as HTMLElement;
    const onInteractive = Boolean(target.closest("button, a, input, [role='button']"));

    const page = currentPageRef.current;
    const inRightHover = !onInteractive && x > pageW * 1.72 && getNeighborTarget(page, "next", false) !== null;
    const inLeftHover = !onInteractive && x < pageW * 0.28 && getNeighborTarget(page, "prev", false) !== null;

    if (inRightHover || inLeftHover) {
      const dir: "next" | "prev" = inRightHover ? "next" : "prev";
      cornerBiasRef.current = bias;

      if (existing && existing.mode === "hover" && existing.dir === dir) {
        overlayRef.current?.updateCurl(currentProgressRef.current, bias);
        return;
      }

      stopAnim();
      const targetPage = getNeighborTarget(page, dir, false)!;
      const startP = dir === "next" ? 0 : 1;
      const hoverP = dir === "next" ? 0.08 : 0.92;
      const session = buildTurnSession(dir, page, targetPage, startP, bias, "hover");
      turnStateRef.current = session;
      setTurnState(session);
      currentProgressRef.current = startP;

      const t0 = performance.now();
      const stepHover = (now: number) => {
        const cur = turnStateRef.current;
        if (!cur || cur.mode !== "hover" || cur.dir !== dir) return;
        const u = clamp((now - t0) / 160, 0, 1);
        const p = startP + (hoverP - startP) * easeOutCubic(u);
        currentProgressRef.current = p;
        overlayRef.current?.updateCurl(p, cornerBiasRef.current);
        if (u < 1) rafRef.current = requestAnimationFrame(stepHover);
        else rafRef.current = null;
      };
      rafRef.current = requestAnimationFrame(stepHover);
    } else if (existing?.mode === "hover") {
      clearHover();
    }
  };

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (turnStateRef.current?.mode === "animate") return;

    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, select, textarea, [role='button']")) {
      return;
    }

    const rect = bookMountRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { pageW, pageH } = dimsRef.current;
    const mobile = isMobileRef.current;

    const side: "left" | "right" = mobile
      ? x < pageW * 0.28
        ? "left"
        : "right"
      : x < pageW
      ? "left"
      : "right";

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      lockedAxis: "none",
      side,
      cornerBias: y < pageH * 0.5 ? -1 : 1,
    };
  };

  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d?.active || e.pointerId !== d.pointerId) {
      handlePointerMoveHover(e);
      return;
    }

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.vx = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = now;

    if (d.lockedAxis === "none") {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.15) {
        d.lockedAxis = "y";
        return;
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
        const mobile = isMobileRef.current;
        const page = currentPageRef.current;
        const dir: "next" | "prev" = dx < 0 ? "next" : "prev";
        const targetPage = getNeighborTarget(page, dir, mobile);
        if (targetPage === null) {
          d.lockedAxis = "y";
          return;
        }
        d.lockedAxis = "x";
        stopAnim();
        cornerBiasRef.current = d.cornerBias;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}

        const existing = turnStateRef.current;
        if (existing && existing.dir === dir) {
          const dragSession: TurnState = { ...existing, mode: "drag" };
          turnStateRef.current = dragSession;
          setTurnState(dragSession);
        } else {
          const startP = dir === "next" ? 0 : 1;
          const session = buildTurnSession(dir, page, targetPage, startP, d.cornerBias, "drag");
          currentProgressRef.current = startP;
          turnStateRef.current = session;
          setTurnState(session);
        }
      }
      return;
    }

    if (d.lockedAxis === "x") {
      const cur = turnStateRef.current;
      if (!cur || cur.mode !== "drag") return;
      const dragRange = Math.max(180, dimsRef.current.pageW * (isMobileRef.current ? 0.85 : 1.35));
      const p =
        cur.dir === "next"
          ? clamp(-dx / dragRange, 0.02, 0.98)
          : clamp(1 - dx / dragRange, 0.02, 0.98);
      currentProgressRef.current = p;
      overlayRef.current?.updateCurl(p, d.cornerBias);
    }
  };

  const finishPointerInteraction = (e: React.PointerEvent<HTMLDivElement>, canceled: boolean) => {
    const d = dragRef.current;
    if (!d?.active || e.pointerId !== d.pointerId) return;
    dragRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (d.lockedAxis === "x") {
      const cur = turnStateRef.current;
      if (!cur) return;
      const p = currentProgressRef.current;

      if (cur.dir === "next") {
        const shouldCommit = !canceled && (p > 0.24 || d.vx < -0.32);
        if (shouldCommit) {
          if (cur.fromPage === 0) playBookOpenSound(isMutedRef.current);
          else playPageTurnSound(isMutedRef.current);
          animateTurnTo(cur, p, 1, cur.toPage, true);
        } else {
          animateTurnTo(cur, p, 0, null, true);
        }
      } else {
        const shouldCommit = !canceled && (p < 0.76 || d.vx > 0.32);
        if (shouldCommit) {
          playPageTurnSound(isMutedRef.current);
          animateTurnTo(cur, p, 0, cur.toPage, true);
        } else {
          animateTurnTo(cur, p, 1, null, true);
        }
      }
      return;
    }

    // Simple click/tap with minimal movement -> turn page on clicked side
    if (!canceled && d.lockedAxis === "none") {
      const dir: "next" | "prev" = d.side === "right" ? "next" : "prev";
      triggerTurn(dir, d.cornerBias);
    }
  };

  // Compute which base pages should visibly sit in the resting left & right slots
  const isCover = currentPage === 0;
  const isBackCover = currentPage === 9;

  let visibleLeftIdx: number | null = null;
  let visibleRightIdx: number | null = null;
  if (turnState && turnState.mode !== "hover") {
    visibleLeftIdx = turnState.baseLeftIdx;
    visibleRightIdx = turnState.baseRightIdx;
  } else if (isMobile) {
    visibleRightIdx = currentPage;
  } else {
    const [l, r] = getDesktopSpreadPair(currentPage);
    visibleLeftIdx = l;
    visibleRightIdx = r;
  }

  // While curling page is active, hide the original DOM instance of frontIdx/backIdx so it isn't visible beneath itself
  const turningFrontIdx = turnState ? turnState.frontIdx : null;
  const turningBackIdx = turnState ? turnState.backIdx : null;

  const showLeftCasing = !isMobile && visibleLeftIdx !== null;
  const showRightCasing = isMobile || visibleRightIdx !== null;

  const spreadWidth = isMobile ? dims.pageW : dims.pageW * 2;
  const spreadHeight = dims.pageH;
  const desktopCenterOffsetX = !isMobile
    ? isCover && (!turnState || turnState.mode === "hover")
      ? -dims.pageW / 2
      : isBackCover && (!turnState || turnState.mode === "hover")
      ? dims.pageW / 2
      : 0
    : 0;

  const getSpreadTitle = () => {
    if (isCover) return "Book Cover";
    if (isBackCover) return "Back Cover";
    if (isMobile) {
      const ch = chapterList[currentPage];
      return ch ? ch.title : `Page ${currentPage}`;
    }
    const leftCh = chapterList[currentPage];
    const rightCh = chapterList[currentPage + 1];
    if (leftCh && rightCh) return `${leftCh.label} & ${rightCh.label}`;
    return leftCh ? leftCh.title : `Pages ${currentPage}`;
  };

  // Render all 10 pages continuously so internal interactive state & Next/Image loads persist
  const renderPageNode = (index: number) => {
    switch (index) {
      case 0:
        return (
          <LoveBookCover
            key={`cover-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_invitation")}
            theme={theme}
            onOpenBook={handleOpenCover}
          />
        );
      case 1:
        return (
          <LoveBookChapterBegan
            key={`ch1-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_timeline")}
            theme={theme}
          />
        );
      case 2:
        return (
          <LoveBookChapterMemories
            key={`ch2-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_gallery")}
            theme={theme}
          />
        );
      case 3:
        return (
          <LoveBookChapterLetter
            key={`ch3-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_letter")}
            theme={theme}
          />
        );
      case 4:
        return (
          <LoveBookChapterReasons
            key={`ch4-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_reasons")}
            theme={theme}
          />
        );
      case 5:
        return (
          <LoveBookChapterGame
            key={`ch5-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_puzzle")}
            theme={theme}
          />
        );
      case 6:
        return (
          <LoveBookChapterSurprise
            key={`ch6-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_surprise_gift")}
            theme={theme}
          />
        );
      case 7:
        return (
          <LoveBookChapterSong
            key={`ch7-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_playlist")}
            theme={theme}
          />
        );
      case 8:
        return (
          <LoveBookChapterEnding
            key={`ch8-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            config={getSectionConfig("love_surprise")}
            theme={theme}
            onCloseBook={handleRestartBook}
          />
        );
      default:
        return (
          <LoveBookBackCover
            key={`ch9-${resetKey}`}
            recipientName={recipient}
            senderName={sender}
            theme={theme}
            onReplay={handleRestartBook}
          />
        );
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center py-2 sm:py-6 px-2 sm:px-4 select-none">
      {/* 3D BOOK STAGE */}
      <div
        ref={stageRef}
        className="relative w-full max-w-5xl mx-auto flex items-center justify-center"
      >
        {/* DESKTOP FLOATING ARROW NAVIGATION */}
        {!isCover && !isMobile && (
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={turnState?.mode === "animate"}
            className="hidden md:flex absolute -left-12 lg:-left-16 z-30 w-11 h-11 items-center justify-center rounded-full bg-white/95 hover:bg-white text-stone-800 border border-[#E0CFBD] shadow-xl hover:scale-110 active:scale-95 transition-all duration-200 disabled:opacity-40"
            title="Previous Page (←)"
            aria-label="Previous Page"
          >
            <ChevronLeft size={22} className="text-[#3a0d15]" />
          </button>
        )}

        {!isBackCover && !isMobile && (
          <button
            type="button"
            onClick={handleNextPage}
            disabled={turnState?.mode === "animate"}
            className="hidden md:flex absolute -right-12 lg:-right-16 z-30 w-11 h-11 items-center justify-center rounded-full bg-white/95 hover:bg-white text-stone-800 border border-[#E0CFBD] shadow-xl hover:scale-110 active:scale-95 transition-all duration-200 disabled:opacity-40"
            title="Next Page (→)"
            aria-label="Next Page"
          >
            <ChevronRight size={22} className="text-[#3a0d15]" />
          </button>
        )}

        {/* HARDCOVER BOOK CASING & INTERACTIVE PAGE SPREAD */}
        <div
          className="relative w-full flex justify-center transition-transform duration-500 ease-out"
          style={{
            transform: desktopCenterOffsetX ? `translateX(${desktopCenterOffsetX}px)` : undefined,
            filter:
              "drop-shadow(0 25px 45px rgba(90, 25, 40, 0.22)) drop-shadow(0 10px 20px rgba(60, 15, 25, 0.15))",
          }}
        >
          {/* SILK RIBBON BOOKMARK PROTRUDING FROM SPINE */}
          <div
            className="absolute left-1/2 -translate-x-1/2 -bottom-12 sm:-bottom-16 w-5 sm:w-6 h-14 sm:h-18 bg-gradient-to-r from-[#800d1e] via-[#b81d34] to-[#690715] z-10 pointer-events-none"
            style={{
              clipPath: "polygon(0% 0%, 100% 0%, 100% 85%, 50% 100%, 0% 85%)",
              filter: "drop-shadow(0 6px 12px rgba(80, 20, 30, 0.35))",
            }}
          >
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-white/25 blur-[0.5px]" />
          </div>

          {/* BOOK MOUNT CONTAINER (Strict pixel aspect ratio, overflow visible for 3D curls) */}
          <div
            ref={bookMountRef}
            onPointerDown={handleBookPointerDown}
            onPointerMove={handleBookPointerMove}
            onPointerUp={(e) => finishPointerInteraction(e, false)}
            onPointerCancel={(e) => finishPointerInteraction(e, true)}
            onPointerLeave={clearHover}
            className="love-book-mount relative mx-auto"
            style={{
              width: `${spreadWidth}px`,
              height: `${spreadHeight}px`,
              maxWidth: "100%",
              overflow: turnState ? "visible" : "hidden",
              touchAction: "pan-y",
              cursor: isBackCover ? "default" : "pointer",
            }}
          >
            {/* BURGUNDY LEATHER HARDCOVER SHELLS */}
            {showLeftCasing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-1 -bottom-1 -left-1.5 rounded-l-xl bg-[#2e060f] border border-[#C5A36A]/45 shadow-md"
                style={{ width: `${dims.pageW + 6}px` }}
              />
            )}
            {showRightCasing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-1 -bottom-1 -right-1.5 rounded-r-xl bg-[#2e060f] border border-[#C5A36A]/45 shadow-md"
                style={{ width: `${dims.pageW + 6}px` }}
              />
            )}

            {/* ALL 10 LIVE PAGES (Positioned cleanly in active spread slots or preloaded off-spread) */}
            {Array.from({ length: TOTAL_PAGES }).map((_, index) => {
              const isHard = index === 0 || index === 9;
              const onLeft = !isMobile && visibleLeftIdx === index && turningBackIdx !== index;
              const onRight =
                visibleRightIdx === index &&
                (turnState?.mode === "hover" ? turningFrontIdx !== index : turningFrontIdx !== index);

              const isVisibleSlot = onLeft || onRight;
              const slotLeft = isMobile ? 0 : onLeft ? 0 : onRight ? dims.pageW : 0;

              return (
                <div
                  key={index}
                  ref={(el) => {
                    pageRefs.current[index] = el;
                  }}
                  data-page-index={index}
                  aria-hidden={!isVisibleSlot}
                  className={`love-book-page ${isHard ? "page-hard" : "page-soft"}`}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${slotLeft}px`,
                    width: `${dims.pageW}px`,
                    height: `${dims.pageH}px`,
                    background: isHard ? "#2e060f" : "#fffdf8",
                    border: isHard ? "none" : "1px solid #e8ddcc",
                    boxSizing: "border-box",
                    overflowX: "hidden",
                    overflowY: isVisibleSlot && !isHard ? "auto" : "hidden",
                    boxShadow: isHard
                      ? "none"
                      : "inset 0 0 35px rgba(180, 140, 100, 0.08)",
                    opacity: isVisibleSlot ? 1 : 0,
                    visibility: isVisibleSlot ? "visible" : "hidden",
                    pointerEvents: isVisibleSlot ? "auto" : "none",
                    zIndex: isVisibleSlot ? 10 : 0,
                  }}
                >
                  {renderPageNode(index)}
                </div>
              );
            })}

            {/* SUBTLE CENTER SPINE BINDING SHADOW FOR OPEN TWO-PAGE SPREADS */}
            {!isMobile && visibleLeftIdx !== null && visibleRightIdx !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 z-20"
                style={{
                  left: `${dims.pageW - 22}px`,
                  width: "44px",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(56, 20, 26, 0.08) 38%, rgba(42, 12, 18, 0.18) 50%, rgba(56, 20, 26, 0.08) 62%, transparent 100%)",
                }}
              />
            )}

            {/* GENUINE 3D KINEMATIC RIB PAGE-CURL OVERLAY */}
            {turnState && (
              <CurvedPageTurnOverlay
                key={`turn-${turnState.uid}`}
                ref={overlayRef}
                config={turnState.overlayConfig}
                uidPrefix={`t${turnState.uid}`}
              />
            )}
          </div>
        </div>
      </div>

      {/* FLOATING BOOK HUD & CONTROLS BAR */}
      <div className="relative z-40 mt-3 sm:mt-4 mb-4 sm:mb-6 flex flex-wrap items-center justify-center gap-1.5 sm:gap-3.5 px-3 sm:px-4 py-2 rounded-full bg-white/95 backdrop-blur-md border border-[#E5D2C2] text-stone-800 shadow-xl shadow-rose-950/8 max-w-[calc(100%-1rem)] sm:max-w-max mx-auto">
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={isCover || turnState?.mode === "animate"}
          className="p-1.5 sm:p-2 rounded-full hover:bg-rose-50 disabled:opacity-30 disabled:hover:bg-transparent text-stone-700 hover:text-rose-900 transition-colors"
          title="Previous Page (←)"
          aria-label="Previous Page"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF3EC] border border-[#E2CEBC] text-xs font-mono text-stone-800">
          <BookOpen size={12} className="text-[#8b3a4a]" />
          <span className="font-semibold">
            {isCover
              ? "Book Cover"
              : isBackCover
              ? "Back Cover"
              : isMobile
              ? `Page ${currentPage} of 8`
              : `Pages ${currentPage} & ${currentPage + 1}`}
          </span>
          <span className="hidden sm:inline-block text-stone-400">•</span>
          <span className="hidden sm:inline-block text-[#3a0d15] font-serif font-bold max-w-[150px] truncate">
            {getSpreadTitle()}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={isBackCover || turnState?.mode === "animate"}
          className="p-1.5 sm:p-2 rounded-full hover:bg-rose-50 disabled:opacity-30 disabled:hover:bg-transparent text-stone-700 hover:text-rose-900 transition-colors"
          title="Next Page (→)"
          aria-label="Next Page"
        >
          <ChevronRight size={16} />
        </button>

        <div className="w-px h-4 bg-stone-300 hidden sm:block" />

        <button
          type="button"
          onClick={() => setShowToc(!showToc)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-serif transition-colors ${
            showToc
              ? "bg-rose-100 text-[#3a0d15] border border-rose-300"
              : "hover:bg-rose-50 text-stone-700"
          }`}
          title="Table of Contents"
        >
          <List size={13} />
          <span className="hidden sm:inline">Chapters</span>
        </button>

        <button
          type="button"
          onClick={() => setIsMuted(!isMuted)}
          className="p-1.5 sm:p-2 rounded-full hover:bg-rose-50 text-stone-600 hover:text-stone-900 transition-colors"
          title={isMuted ? "Unmute Paper Audio" : "Mute Paper Audio"}
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {!isCover && (
          <button
            type="button"
            onClick={handleRestartBook}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-serif font-semibold text-[#8b3a4a] hover:text-[#5c1b27] hover:bg-rose-50 border border-rose-200 transition-colors"
            title="Return to Front Cover"
          >
            <RotateCcw size={12} />
            <span>Close Book</span>
          </button>
        )}
      </div>

      {/* TABLE OF CONTENTS MODAL */}
      {showToc && (
        <div
          onClick={() => setShowToc(false)}
          className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 text-stone-900 font-serif"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 mb-4">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-[#8b3a4a]" />
                <h3 className="font-bold text-base text-[#3a0d15]">
                  Chapters of Our Story
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowToc(false)}
                className="p-1 rounded-full hover:bg-stone-100 text-stone-500"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
              {chapterList.map((ch) => (
                <button
                  key={ch.page}
                  type="button"
                  onClick={() => handleTurnToPage(ch.page)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors ${
                    currentPage === ch.page
                      ? "bg-[#3a0d15] text-amber-100 font-bold"
                      : "hover:bg-rose-50/80 text-stone-700"
                  }`}
                >
                  <span className="truncate pr-2">{ch.title}</span>
                  <span className="font-mono text-[10px] opacity-60 shrink-0">
                    {ch.page === 0 ? "Cover" : ch.page === 9 ? "Back" : `Page ${ch.page}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
