"use client";

import React, { useEffect, useImperativeHandle, useRef, forwardRef, useCallback } from "react";

export const NUM_CURL_RIBS = 18;

export interface CurvedTurnConfig {
  frontEl: HTMLElement | null;
  backEl: HTMLElement | null;
  direction: "next" | "prev";
  isHardCover?: boolean;
  isMobile: boolean;
  hasLeftBase: boolean;
  hasRightBase: boolean;
  pageW: number;
  pageH: number;
  initialProgress: number;
  cornerBias: number; // -1 = top corner leads, +1 = bottom corner leads
}

export interface CurvedPageTurnHandle {
  updateCurl: (progress: number, cornerBias?: number) => void;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const smootherstep = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

function getRibBounds(i: number, pageW: number, totalRibs: number) {
  const x0 = Math.round((i * pageW) / totalRibs);
  const x1 = Math.round(((i + 1) * pageW) / totalRibs);
  return { x0, x1, ribW: x1 - x0 };
}

/**
 * Deep-clones a live storybook page DOM node into a turn slice while rewriting
 * inline SVG <defs> IDs so cloned gradients render cleanly without ID collisions.
 */
function buildClonedPageNode(
  sourceEl: HTMLElement,
  pageW: number,
  pageH: number,
  offsetX: number,
  uid: string
): HTMLElement {
  const clone = sourceEl.cloneNode(true) as HTMLElement;

  const idNodes = clone.querySelectorAll("[id]");
  const idMap = new Map<string, string>();
  idNodes.forEach((el) => {
    const oldId = el.getAttribute("id");
    if (oldId) {
      const nextId = `${oldId}-${uid}`;
      idMap.set(oldId, nextId);
      el.setAttribute("id", nextId);
    }
  });
  if (idMap.size > 0) {
    clone.querySelectorAll("*").forEach((el) => {
      for (const attr of ["fill", "stroke", "clip-path", "filter", "mask"]) {
        const val = el.getAttribute(attr);
        if (val && val.includes("url(#")) {
          let updated = val;
          idMap.forEach((nextId, oldId) => {
            updated = updated.replace(`url(#${oldId})`, `url(#${nextId})`);
          });
          el.setAttribute(attr, updated);
        }
      }
    });
  }

  clone.querySelectorAll(".animate-pulse").forEach((el) => {
    el.classList.remove("animate-pulse");
  });

  const srcScrollables = sourceEl.querySelectorAll<HTMLElement>(".overflow-y-auto");
  const dstScrollables = clone.querySelectorAll<HTMLElement>(".overflow-y-auto");
  srcScrollables.forEach((src, i) => {
    if (dstScrollables[i] && src.scrollTop > 0) {
      dstScrollables[i].scrollTop = src.scrollTop;
    }
  });

  Object.assign(clone.style, {
    position: "absolute",
    top: "0px",
    left: `${offsetX}px`,
    width: `${pageW}px`,
    height: `${pageH}px`,
    margin: "0px",
    visibility: "visible",
    opacity: "1",
    pointerEvents: "none",
    transform: "none",
    transition: "none",
  });

  return clone;
}

function buildFallbackPageNode(pageW: number, pageH: number, isHardCover: boolean): HTMLElement {
  const el = document.createElement("div");
  Object.assign(el.style, {
    position: "absolute",
    top: "0px",
    left: "0px",
    width: `${pageW}px`,
    height: `${pageH}px`,
    background: isHardCover
      ? "linear-gradient(135deg, #3b0812 0%, #24040b 100%)"
      : "linear-gradient(90deg, #fffdf8 0%, #faf3e8 88%, #efe3d2 100%)",
    border: isHardCover ? "1px solid rgba(212, 175, 55, 0.35)" : "1px solid #e6d8c3",
    boxSizing: "border-box",
    pointerEvents: "none",
  });
  return el;
}

interface Props {
  config: CurvedTurnConfig;
  uidPrefix: string;
}

/**
 * Renders a 3D kinematic chain of subdivided slices anchored at the book spine.
 * Updates transforms and shading directly via refs for 60fps interaction without per-frame re-renders.
 */
export const CurvedPageTurnOverlay = forwardRef<CurvedPageTurnHandle, Props>(
  function CurvedPageTurnOverlay({ config, uidPrefix }, ref) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const ribRefs = useRef<(HTMLDivElement | null)[]>([]);
    const frontSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const backSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const frontShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const backShadeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const castShadowRef = useRef<HTMLDivElement | null>(null);
    const cornerShadowRef = useRef<HTMLDivElement | null>(null);

    const {
      pageW,
      pageH,
      isMobile,
      isHardCover = false,
      direction,
      hasLeftBase,
      hasRightBase,
      cornerBias,
      initialProgress,
    } = config;
    const ribCount = isHardCover ? 1 : NUM_CURL_RIBS;

    useEffect(() => {
      for (let i = 0; i < ribCount; i++) {
        const { x0, x1 } = getRibBounds(i, pageW, ribCount);
        const fSlot = frontSlotRefs.current[i];
        const bSlot = backSlotRefs.current[i];
        if (fSlot) {
          fSlot.replaceChildren(
            config.frontEl
              ? buildClonedPageNode(config.frontEl, pageW, pageH, -x0, `${uidPrefix}-f${i}`)
              : buildFallbackPageNode(pageW, pageH, isHardCover)
          );
        }
        if (bSlot) {
          const backOffset = -(pageW - x1);
          bSlot.replaceChildren(
            config.backEl
              ? buildClonedPageNode(config.backEl, pageW, pageH, backOffset, `${uidPrefix}-b${i}`)
              : buildFallbackPageNode(pageW, pageH, isHardCover)
          );
        }
      }
    }, [config.frontEl, config.backEl, pageW, pageH, isHardCover, ribCount, uidPrefix]);

    const applyCurl = useCallback(
      (rawP: number, biasOverride?: number) => {
        const bias = biasOverride ?? cornerBias;
        const p = clamp(rawP, 0, 1);
        const isPrev = direction === "prev";
        const maxDeg = isMobile ? 138 : 180;

        // Spine rotation waits briefly while outer corner lifts, then sweeps cleanly around binding
        const spineSweep = isPrev
          ? smootherstep(clamp((p - 0.08) / 0.82, 0, 1))
          : smootherstep(clamp((p - 0.10) / 0.80, 0, 1));
        const phiDeg = isHardCover
          ? maxDeg * smootherstep(p)
          : maxDeg * spineSweep;

        const cornerPhase = isPrev
          ? clamp((1 - p) / 0.36, 0, 1)
          : clamp(p / 0.36, 0, 1);
        const cornerBell = Math.sin(Math.PI * cornerPhase);
        const archBell = Math.sin(Math.PI * spineSweep);

        const cornerCurlDeg = isHardCover ? 0 : 42;
        const archLagDeg = isHardCover ? 0 : 48;

        let prevTheta = 0;
        let projX = 0;

        for (let i = 0; i < ribCount; i++) {
          const ribEl = ribRefs.current[i];
          if (!ribEl) continue;

          const { ribW } = getRibBounds(i, pageW, ribCount);
          const rMid = (i + 0.5) / ribCount;
          const cornerLift = cornerCurlDeg * cornerBell * Math.pow(rMid, 1.85);
          const radialLag = archLagDeg * archBell * Math.pow(rMid, 1.12);

          let theta = isPrev
            ? phiDeg - cornerLift + radialLag
            : phiDeg + cornerLift - radialLag;
          theta = clamp(theta, 0, maxDeg);

          const dTheta = theta - prevTheta;
          prevTheta = theta;

          const rad = (theta * Math.PI) / 180;
          projX += ribW * Math.cos(rad);

          const twistDeg =
            !isHardCover && cornerBell > 0.005
              ? bias * 0.72 * cornerBell * Math.pow(rMid, 2.2)
              : 0;

          ribEl.style.transform =
            twistDeg !== 0
              ? `rotateY(${(-dTheta).toFixed(3)}deg) rotateX(${twistDeg.toFixed(3)}deg)`
              : `rotateY(${(-dTheta).toFixed(3)}deg)`;

          const fShade = frontShadeRefs.current[i];
          if (fShade) {
            if (theta < 88) {
              const crestHighlight = clamp(Math.sin(rad) * 0.12, 0, 0.12);
              const curveShade = clamp(0.16 * Math.pow(theta / 90, 1.4), 0, 0.16);
              fShade.style.background =
                theta < 40
                  ? `rgba(255, 252, 245, ${crestHighlight.toFixed(3)})`
                  : `rgba(46, 14, 22, ${(curveShade * 0.58).toFixed(3)})`;
            } else {
              fShade.style.background = "transparent";
            }
          }

          const bShade = backShadeRefs.current[i];
          if (bShade) {
            if (theta > 86) {
              const backRatio = clamp((maxDeg - theta) / 90, 0, 1);
              const spineFoldShade = (1 - rMid) * 0.06 * archBell;
              const shadeAlpha = clamp(0.16 * backRatio + spineFoldShade, 0, 0.22);
              bShade.style.background = `rgba(44, 14, 20, ${shadeAlpha.toFixed(3)})`;
            } else {
              bShade.style.background = "transparent";
            }
          }
        }

        if (rootRef.current) {
          if (isMobile) {
            const fadeOut = p > 0.72 ? clamp(1 - (p - 0.72) / 0.24, 0, 1) : 1;
            rootRef.current.style.opacity = fadeOut.toFixed(3);
          } else {
            rootRef.current.style.opacity = "1";
          }
        }

        // Dynamic soft cast shadow tracking arch across underlying spread bounds
        if (castShadowRef.current) {
          const shadowBell = Math.sin(Math.PI * p);
          const spineOffset = isMobile ? 0 : pageW;
          const shadowWidth = Math.max(54, pageW * (0.28 + 0.42 * shadowBell));
          const rawCenter = spineOffset + projX * 0.55;
          const minX = isMobile ? 0 : hasLeftBase ? 0 : pageW;
          const maxX = isMobile ? pageW : hasRightBase ? pageW * 2 : pageW;
          const clampedLeft = clamp(rawCenter - shadowWidth / 2, minX, Math.max(minX, maxX - shadowWidth));
          const maxVisibleW = Math.max(0, Math.min(shadowWidth, maxX - clampedLeft));
          const alpha = clamp(0.22 * shadowBell, 0, 0.22);
          castShadowRef.current.style.left = `${clampedLeft.toFixed(1)}px`;
          castShadowRef.current.style.width = `${maxVisibleW.toFixed(1)}px`;
          castShadowRef.current.style.opacity = maxVisibleW > 8 ? alpha.toFixed(3) : "0";
        }

        if (cornerShadowRef.current) {
          const spineOffset = isMobile ? 0 : pageW;
          const onLeftCorner = isPrev && !isMobile;
          const cAlpha = onLeftCorner && !hasLeftBase ? 0 : clamp(0.18 * cornerBell, 0, 0.18);
          cornerShadowRef.current.style.opacity = cAlpha.toFixed(3);
          cornerShadowRef.current.style.left = onLeftCorner
            ? "0px"
            : `${spineOffset + pageW * 0.48}px`;
          const cornerX = onLeftCorner ? "0%" : "100%";
          const cornerY = bias < 0 ? "0%" : "100%";
          cornerShadowRef.current.style.top = bias < 0 ? "0px" : "auto";
          cornerShadowRef.current.style.bottom = bias < 0 ? "auto" : "0px";
          cornerShadowRef.current.style.background = `radial-gradient(ellipse at ${cornerX} ${cornerY}, rgba(42, 10, 18, 0.38) 0%, rgba(42, 10, 18, 0.12) 45%, transparent 72%)`;
        }
      },
      [cornerBias, direction, hasLeftBase, hasRightBase, isHardCover, isMobile, pageW, ribCount]
    );

    useImperativeHandle(
      ref,
      () => ({
        updateCurl: applyCurl,
      }),
      [applyCurl]
    );

    useEffect(() => {
      applyCurl(initialProgress, cornerBias);
    }, [applyCurl, initialProgress, cornerBias]);

    const renderRib = (i: number): React.ReactNode => {
      const isSpine = i === 0;
      const isOuter = i === ribCount - 1;
      const { ribW } = getRibBounds(i, pageW, ribCount);
      const prevRibW = isSpine ? 0 : getRibBounds(i - 1, pageW, ribCount).ribW;
      const sliceW = ribW + (isOuter ? 0 : 0.75);

      return (
        <div
          key={i}
          ref={(el) => {
            ribRefs.current[i] = el;
          }}
          className="love-book-curl-rib"
          style={{
            position: "absolute",
            top: 0,
            left: isSpine ? 0 : `${prevRibW}px`,
            width: `${ribW}px`,
            height: `${pageH}px`,
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${sliceW}px`,
              height: `${pageH}px`,
              overflow: "hidden",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(0.75px)",
              background: isHardCover ? "#2e060f" : "#fffdf8",
              borderTop: isHardCover ? "1px solid rgba(212,175,55,0.4)" : "1px solid #eadfce",
              borderBottom: isHardCover ? "1px solid rgba(212,175,55,0.4)" : "1px solid #eadfce",
              borderRight: isOuter
                ? isHardCover
                  ? "2.5px solid #c59b4a"
                  : "2px solid #e6dac6"
                : "none",
              boxSizing: "border-box",
            }}
          >
            <div
              ref={(el) => {
                frontSlotRefs.current[i] = el;
              }}
              className="relative w-full h-full pointer-events-none"
            />
            <div
              ref={(el) => {
                frontShadeRefs.current[i] = el;
              }}
              className="absolute inset-0 pointer-events-none"
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${sliceW}px`,
              height: `${pageH}px`,
              overflow: "hidden",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(0.75px)",
              background: "#fffdf8",
              borderTop: "1px solid #eadfce",
              borderBottom: "1px solid #eadfce",
              borderLeft: isOuter ? "2px solid #e6dac6" : "none",
              boxSizing: "border-box",
            }}
          >
            <div
              ref={(el) => {
                backSlotRefs.current[i] = el;
              }}
              className="relative w-full h-full pointer-events-none"
            />
            <div
              ref={(el) => {
                backShadeRefs.current[i] = el;
              }}
              className="absolute inset-0 pointer-events-none"
            />
          </div>

          {i + 1 < ribCount ? renderRib(i + 1) : null}
        </div>
      );
    };

    const spineLeft = isMobile ? 0 : pageW;

    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        className="love-book-curl-overlay pointer-events-none absolute inset-0 z-30"
        style={{
          perspective: "2200px",
          perspectiveOrigin: "50% 48%",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          ref={castShadowRef}
          className="absolute top-0 bottom-0 pointer-events-none"
          style={{
            opacity: 0,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(36, 10, 16, 0.35) 38%, rgba(36, 10, 16, 0.52) 52%, rgba(36, 10, 16, 0.22) 72%, transparent 100%)",
            filter: "blur(14px)",
            zIndex: 1,
          }}
        />

        <div
          ref={cornerShadowRef}
          className="absolute pointer-events-none"
          style={{
            width: `${pageW * 0.52}px`,
            height: `${pageH * 0.45}px`,
            opacity: 0,
            zIndex: 2,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 0,
            left: `${spineLeft}px`,
            width: `${pageW}px`,
            height: `${pageH}px`,
            transformStyle: "preserve-3d",
            zIndex: 5,
          }}
        >
          {renderRib(0)}
        </div>
      </div>
    );
  }
);
