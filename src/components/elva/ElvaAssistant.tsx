"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getElvaPageContext } from "@/lib/elva/ElvaPageContext";
import {
  advanceConversation,
  answerFreeTextQuery,
  createInitialConversationState,
  createRestartedConversationState,
  getRepliesForCurrentNode,
  goBackConversation,
} from "@/lib/elva/ElvaConversationEngine";
import {
  ElvaConversationState,
  ElvaPricingSnapshot,
  ElvaQuickReply,
} from "@/lib/elva/types";
import { ElvaFloatingButton } from "./ElvaFloatingButton";
import { ElvaChatPanel } from "./ElvaChatPanel";

const INTRO_STORAGE_KEY = "elva_intro_dismissed_v1";

const INITIAL_PRICING: ElvaPricingSnapshot = {
  status: "idle",
  currency: "INR",
  occasionPrices: {},
  products: [],
};

export function ElvaAssistant() {
  const pathname = usePathname();
  const router = useRouter();

  const pageContext = useMemo(() => getElvaPageContext(pathname), [pathname]);

  const [isOpen, setIsOpen] = useState(false);
  const [showIntroBubble, setShowIntroBubble] = useState(false);
  const [pricing, setPricing] = useState<ElvaPricingSnapshot>(INITIAL_PRICING);
  const [conversation, setConversation] = useState<ElvaConversationState>(() =>
    createInitialConversationState(pageContext, INITIAL_PRICING)
  );

  // Show gentle one-time session intro bubble after delay, then auto-dismiss cleanly
  useEffect(() => {
    if (!pageContext.shouldShow || typeof window === "undefined") return;
    try {
      const dismissed = sessionStorage.getItem(INTRO_STORAGE_KEY);
      if (dismissed === "1") return;
    } catch {
      return;
    }

    let autoHideTimer: ReturnType<typeof setTimeout> | null = null;
    const showTimer = setTimeout(() => {
      setShowIntroBubble(true);
      autoHideTimer = setTimeout(() => {
        setShowIntroBubble(false);
        try {
          sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        } catch {}
      }, 5000);
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      if (autoHideTimer) clearTimeout(autoHideTimer);
    };
  }, [pageContext.shouldShow]);

  // Lazily fetch authoritative live pricing when the user opens Elva (avoids redundant calls on every page load)
  const fetchPricingSnapshot = useCallback(async () => {
    try {
      setPricing((prev) => (prev.status === "loaded" ? prev : { ...prev, status: "loading" }));
      const res = await fetch("/api/settings/pricing", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch pricing");
      const data = await res.json();
      if (data?.pricing) {
        setPricing({
          status: "loaded",
          currency: data.pricing.currency || "INR",
          basePrice: data.pricing.basePrice,
          customDomainPrice: data.pricing.customDomainPrice,
          hostingDurationMonths: data.pricing.hostingDurationMonths,
          renewalPolicy: data.pricing.renewalPolicy,
          cnameTarget: data.pricing.cnameTarget,
          paymentMethodsAllowed: data.pricing.paymentMethodsAllowed,
          occasionPrices: data.pricing.occasionPrices || {},
          products: Array.isArray(data.pricing.products) ? data.pricing.products : [],
        });
      } else {
        setPricing((prev) => ({ ...prev, status: "error" }));
      }
    } catch {
      setPricing((prev) => ({ ...prev, status: "error" }));
    }
  }, []);

  // Keep fresh greeting synced with current route if user hasn't stepped into a branch yet
  useEffect(() => {
    if (!pageContext.shouldShow) return;
    queueMicrotask(() => {
      setConversation((prev) => {
        if (prev.history.length > 0) return prev;
        return createInitialConversationState(pageContext, pricing);
      });
    });
  }, [pageContext, pricing]);

  const dismissIntro = useCallback(() => {
    setShowIntroBubble(false);
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {}
  }, []);

  const handleOpen = useCallback(() => {
    dismissIntro();
    setIsOpen(true);
    if (pricing.status === "error" || pricing.status === "idle") {
      void fetchPricingSnapshot();
    }
  }, [dismissIntro, pricing.status, fetchPricingSnapshot]);

  const handleMinimise = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleBack = useCallback(() => {
    setConversation((prev) => goBackConversation(prev));
  }, []);

  const handleRestart = useCallback(() => {
    setConversation(createRestartedConversationState(pageContext, pricing));
  }, [pageContext, pricing]);

  const handleNavigate = useCallback(
    (href: string) => {
      if (!href) return;
      // Minimise on smaller viewports so the destination page opens unobstructed
      if (typeof window !== "undefined" && window.innerWidth < 768) {
        setIsOpen(false);
      }
      router.push(href);
    },
    [router]
  );

  const handleSelectReply = useCallback(
    (reply: ElvaQuickReply) => {
      if (reply.action === "navigate" && reply.href) {
        handleNavigate(reply.href);
        return;
      }
      setConversation((prev) =>
        advanceConversation(prev, reply, pageContext, pricing)
      );
    },
    [handleNavigate, pageContext, pricing]
  );

  const handleSendFreeText = useCallback(
    (text: string) => {
      setConversation((prev) => answerFreeTextQuery(prev, text, pageContext, pricing));
    },
    [pageContext, pricing]
  );

  const currentReplies = useMemo(
    () => getRepliesForCurrentNode(conversation, pageContext, pricing),
    [conversation, pageContext, pricing]
  );

  if (!pageContext.shouldShow) {
    return null;
  }

  return (
    <>
      <ElvaFloatingButton
        isOpen={isOpen}
        isEditorRoute={pageContext.isEditorRoute}
        showIntroBubble={showIntroBubble && !isOpen}
        introText={pageContext.introBubbleText}
        onOpen={handleOpen}
        onDismissIntro={dismissIntro}
      />

      <ElvaChatPanel
        isOpen={isOpen}
        contextBadge={pageContext.contextBadge}
        messages={conversation.messages}
        replies={currentReplies}
        canGoBack={conversation.history.length > 0}
        onSelectReply={handleSelectReply}
        onSendFreeText={handleSendFreeText}
        onNavigate={handleNavigate}
        onBack={handleBack}
        onRestart={handleRestart}
        onMinimise={handleMinimise}
        onClose={handleClose}
      />
    </>
  );
}
