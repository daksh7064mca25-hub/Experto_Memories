"use client";

import React, { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Smartphone,
  Monitor,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Share2,
  Check,
  Globe,
  Lock,
  ChevronUp,
  ChevronDown,
  Plus,
  Save,
  Palette,
  ExternalLink,
  Sliders,
  Sparkles,
  QrCode,
  MessageCircle,
  Music,
  User,
  Layers,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Pencil,
  X,
  Undo2,
} from "lucide-react";
import { resolveTapTarget, focusMatchingControl, EditableFieldHint } from "@/lib/editor-tap-target";
import { WebsiteProjectData, WebsiteSectionData, ThemeId } from "@/types/website";
import { cleanSectionTitle, getSequentialVisibleIndex } from "@/config/anniversary-template";
import { THEMES } from "@/config/themes";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";
import { ANNIVERSARY_THEMES, getThemeConfig } from "@/config/anniversary-themes";
import { LOVE_THEMES } from "@/config/love-themes";
import { MediaUploader } from "@/components/studio/editor/MediaUploader";
import {
  buildGuestDraftProject,
  clearGuestDraft,
  loadGuestDraft,
  saveGuestDraft,
} from "@/lib/guest-draft";

const RendererLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF5F0] text-stone-500 font-serif text-xs">
    Loading Preview Studio...
  </div>
);

const ControlsLoader = () => (
  <div className="p-6 text-center text-xs font-serif text-stone-400">
    Loading controls...
  </div>
);

const ApologyRenderer = dynamic(
  () => import("@/components/apology/ApologyRenderer").then((m) => m.ApologyRenderer),
  { loading: RendererLoader }
);
const AnniversaryRenderer = dynamic(
  () => import("@/components/anniversary/AnniversaryRenderer").then((m) => m.AnniversaryRenderer),
  { loading: RendererLoader }
);
const BirthdayRenderer = dynamic(
  () => import("@/components/birthday/BirthdayRenderer").then((m) => m.BirthdayRenderer),
  { loading: RendererLoader }
);
const LoveRenderer = dynamic(
  () => import("@/components/love/LoveRenderer").then((m) => m.LoveRenderer),
  { loading: RendererLoader }
);
const WeddingRenderer = dynamic(
  () => import("@/components/wedding/WeddingRenderer").then((m) => m.WeddingRenderer),
  { loading: RendererLoader }
);

const SectionControls = dynamic(
  () => import("@/components/studio/editor/SectionControls").then((m) => m.SectionControls),
  { loading: ControlsLoader }
);
const AnniversarySectionControls = dynamic(
  () => import("@/components/studio/editor/AnniversarySectionControls").then((m) => m.AnniversarySectionControls),
  { loading: ControlsLoader }
);
const BirthdaySectionControls = dynamic(
  () => import("@/components/studio/editor/BirthdaySectionControls").then((m) => m.BirthdaySectionControls),
  { loading: ControlsLoader }
);
const LoveSectionControls = dynamic(
  () => import("@/components/studio/editor/LoveSectionControls").then((m) => m.LoveSectionControls),
  { loading: ControlsLoader }
);
const WeddingSectionControls = dynamic(
  () => import("@/components/studio/editor/WeddingSectionControls").then((m) => m.WeddingSectionControls),
  { loading: ControlsLoader }
);
const PublishPricingModal = dynamic(
  () => import("@/components/commerce/PublishPricingModal").then((m) => m.PublishPricingModal),
  { ssr: false }
);

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Canvas render error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 shadow-sm max-w-md mx-auto my-12">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
            <Sparkles size={24} />
          </div>
          <h4 className="font-serif font-bold text-stone-900 text-sm mb-1">Preview Canvas Notice</h4>
          <p className="text-xs text-stone-500 mb-4">
            {this.state.error?.message || "There was a display issue rendering this canvas preview."}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 rounded-xl text-xs font-serif font-bold bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            Retry Canvas Preview
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface Props {
  params?: Promise<{ id: string }>;
}

export default function CustomerVisualEditorPage({ params }: Props) {
  const router = useRouter();
  const routeParams = useParams();

  let idFromProps = "";
  if (params) {
    if (typeof (params as any).then === "function") {
      const resolved = use(params as Promise<{ id: string }>);
      if (resolved && resolved.id) idFromProps = resolved.id;
    } else if (typeof params === "object" && (params as any).id) {
      idFromProps = (params as any).id;
    }
  }

  const id =
    idFromProps ||
    (typeof routeParams?.id === "string"
      ? routeParams.id
      : Array.isArray(routeParams?.id)
      ? routeParams.id[0]
      : "") ||
    "";

  const isGuestMode = id === "guest";
  const [guestGoogleEnabled, setGuestGoogleEnabled] = useState(false);
  const [project, setProject] = useState<WebsiteProjectData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isGuestAuthModalOpen, setIsGuestAuthModalOpen] = useState(false);
  const [guestAuthIntent, setGuestAuthIntent] = useState<"claim" | "publish">("publish");
  const [isClaimingGuestDraft, setIsClaimingGuestDraft] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");
  const [activeEditorTab, setActiveEditorTab] = useState<
    "sections" | "details" | "theme" | "music" | "privacy"
  >("sections");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved" | "error">("saved");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [mobileMode, setMobileMode] = useState<"edit" | "preview">("edit");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileSheetCollapsed, setMobileSheetCollapsed] = useState(false);
  const [mobileTapInfo, setMobileTapInfo] = useState<{
    fieldHint: EditableFieldHint;
    fieldLabel: string;
    sectionTitle: string;
  } | null>(null);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isOpeningPreviewActive, setIsOpeningPreviewActive] = useState(false);
  const [openingPreviewKey, setOpeningPreviewKey] = useState(0);
  const [openingPreviewViewport, setOpeningPreviewViewport] = useState<"mobile" | "desktop">("mobile");

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const canvasScrollRef = useRef<HTMLDivElement | null>(null);
  const highlightedElRef = useRef<HTMLElement | null>(null);
  const mobileSheetBodyRef = useRef<HTMLDivElement | null>(null);
  const projectRef = useRef<WebsiteProjectData | null>(null);
  const undoStackRef = useRef<WebsiteProjectData[]>([]);
  const lastUndoGroupRef = useRef<string | null>(null);
  const undoGroupTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [undoCount, setUndoCount] = useState(0);

  const clearTapHighlight = () => {
    if (highlightedElRef.current) {
      highlightedElRef.current.removeAttribute("data-editor-selected");
      highlightedElRef.current = null;
    }
  };

  // Clear highlight when leaving edit mode or closing sheet
  useEffect(() => {
    if (mobileMode === "preview" || !mobileSheetOpen) {
      clearTapHighlight();
    }
  }, [mobileMode, mobileSheetOpen]);

  // Focus matching control when bottom sheet opens for a tapped element
  useEffect(() => {
    if (!mobileSheetOpen || mobileSheetCollapsed || !mobileTapInfo || !mobileSheetBodyRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      if (mobileSheetBodyRef.current) {
        focusMatchingControl(mobileSheetBodyRef.current, mobileTapInfo.fieldHint);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [mobileSheetOpen, mobileSheetCollapsed, mobileTapInfo, selectedSectionId]);

  const handleMobilePreviewTapCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window === "undefined" || window.innerWidth >= 1024 || mobileMode !== "edit" || !project) {
      return;
    }
    const previewRoot = canvasScrollRef.current;
    const rawTarget = e.target as HTMLElement | null;
    if (!previewRoot || !rawTarget) return;

    const resolution = resolveTapTarget(rawTarget, previewRoot, project.sections);
    e.preventDefault();
    e.stopPropagation();

    clearTapHighlight();
    if (resolution.highlightElement) {
      resolution.highlightElement.setAttribute("data-editor-selected", "true");
      highlightedElRef.current = resolution.highlightElement;
    }

    if (resolution.section) {
      const displayTitle =
        resolution.section.title?.trim() ||
        resolution.section.type
          .replace(/^wedding_|^birthday_|^love_|^anniversary_|^apology_/, "")
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
      setSelectedSectionId(resolution.section.id);
      setMobileTapInfo({
        fieldHint: resolution.fieldHint,
        fieldLabel: resolution.fieldLabel,
        sectionTitle: displayTitle,
      });
      setMobileSheetCollapsed(false);
      setMobileSheetOpen(true);
    } else if (resolution.openProjectTab) {
      setSelectedSectionId(null);
      setActiveEditorTab(resolution.openProjectTab);
      setMobileTapInfo({
        fieldHint: resolution.fieldHint,
        fieldLabel: resolution.fieldLabel,
        sectionTitle: "Theme & Background",
      });
      setMobileSheetCollapsed(false);
      setMobileSheetOpen(true);
    }
  };

  // Protection against accidental navigation while changes are unsaved or saving
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === "unsaved" || saveStatus === "saving") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  // Listen to custom event for opening animation testing from child section controls
  useEffect(() => {
    const handlePreviewOpening = () => setIsOpeningPreviewActive(true);
    window.addEventListener("preview-opening", handlePreviewOpening);
    return () => window.removeEventListener("preview-opening", handlePreviewOpening);
  }, []);

  // Fetch initial project (or initialize/claim guest draft from localStorage)
  useEffect(() => {
    const load = async () => {
      try {
        setLoadError(null);

        if (isGuestMode) {
          const existingDraft =
            loadGuestDraft() ||
            buildGuestDraftProject({
              title: "My Personalised Gift",
              occasionType: "love",
              recipientName: "My Love",
              senderName: "Forever Yours",
              theme: "burgundy-velvet",
            });
          saveGuestDraft(existingDraft);

          const urlParams =
            typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
          const actionParam = urlParams?.get("action");

          fetch("/api/auth/customer/providers", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((pData) => {
              if (pData && typeof pData.googleEnabled === "boolean") {
                setGuestGoogleEnabled(pData.googleEnabled);
              }
            })
            .catch(() => {});

          // If signed in and returning to /editor/guest?action=claim|publish, auto-sync to cloud
          try {
            const meRes = await fetch("/api/auth/customer/me", {
              credentials: "include",
              cache: "no-store",
            });
            const meData = await meRes.json().catch(() => null);
            if (meData?.authenticated && (actionParam === "claim" || actionParam === "publish")) {
              setIsClaimingGuestDraft(true);
              const createRes = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  title: existingDraft.title,
                  occasionType: existingDraft.occasionType,
                  recipientName: existingDraft.recipientName,
                  senderName: existingDraft.senderName,
                  partner1Name: existingDraft.partner1Name,
                  partner2Name: existingDraft.partner2Name,
                  anniversaryDate: existingDraft.anniversaryDate,
                  birthdayDate: existingDraft.birthdayDate,
                  recipientType: existingDraft.recipientType,
                  subcategoryId: existingDraft.subcategoryId,
                  weddingDetails: existingDraft.weddingDetails,
                  theme: existingDraft.theme,
                }),
              });
              const createData = await createRes.json().catch(() => null);
              if (createRes.ok && createData?.project?._id) {
                const newId = createData.project._id;
                const { _id: _omitId, slug: _omitSlug, ...syncPayload } = existingDraft as any;
                await fetch(`/api/projects/${newId}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({
                    ...syncPayload,
                    slug: createData.project.slug,
                  }),
                });
                clearGuestDraft();
                router.replace(
                  actionParam === "publish" ? `/editor/${newId}?openPublish=1` : `/editor/${newId}`
                );
                return;
              }
              setIsClaimingGuestDraft(false);
            }
          } catch {
            setIsClaimingGuestDraft(false);
          }

          projectRef.current = existingDraft;
          undoStackRef.current = [];
          lastUndoGroupRef.current = null;
          if (undoGroupTimerRef.current) clearTimeout(undoGroupTimerRef.current);
          setUndoCount(0);
          setProject(existingDraft);
          if (existingDraft.sections && existingDraft.sections.length > 0) {
            setSelectedSectionId((prev) => prev || existingDraft.sections[0].id);
          }
          return;
        }

        const res = await fetch(`/api/projects/${id}`, { credentials: "include" });
        if (res.status === 401) {
          router.push(`/customer/login?redirect=/editor/${id}&reason=session_expired`);
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.project) {
          setLoadError(data.error || "Could not load this website project.");
          return;
        }
        projectRef.current = data.project;
        undoStackRef.current = [];
        lastUndoGroupRef.current = null;
        if (undoGroupTimerRef.current) clearTimeout(undoGroupTimerRef.current);
        setUndoCount(0);
        setProject(data.project);
        if (data.project.sections && data.project.sections.length > 0) {
          setSelectedSectionId((prev) => prev || data.project.sections[0].id);
        }
        if (typeof window !== "undefined") {
          const openPub = new URLSearchParams(window.location.search).get("openPublish");
          if (openPub === "1" && data.project.paymentStatus !== "paid") {
            setIsPricingModalOpen(true);
          }
        }
      } catch (err) {
        console.error("Failed to load project:", err);
        setLoadError("Network error loading website project. Please retry.");
      }
    };
    load();
  }, [id, isGuestMode, router]);

  const scrollSectionIntoView = (sectionId: string) => {
    try {
      const container = canvasScrollRef.current;
      if (!container) return;
      const target =
        container.querySelector(`#${sectionId}`) ||
        container.querySelector(`[data-section-id="${sectionId}"]`) ||
        container.querySelector(
          `[data-section-type="${sectionId.replace(/^sec-/, "").replace(/-/g, "_")}"]`
        );
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch {
      // Safe fallback
    }
  };

  // Debounced autosave (localStorage for guest drafts, cloud API for authenticated accounts)
  const triggerAutosave = (updatedProj: WebsiteProjectData) => {
    if (isGuestMode) {
      const ok = saveGuestDraft(updatedProj);
      setSaveStatus(ok ? "saved" : "error");
      return;
    }

    setSaveStatus("unsaved");
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(async () => {
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/projects/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedProj),
          credentials: "include",
        });

        if (res.ok) {
          setSaveStatus("saved");
        } else {
          setSaveStatus("error");
        }
      } catch {
        setSaveStatus("error");
      }
    }, 1000);
  };

  const handleManualSave = async () => {
    if (!project) return;
    if (isGuestMode) {
      saveGuestDraft(project);
      setSaveStatus("saved");
      setGuestAuthIntent("claim");
      setIsGuestAuthModalOpen(true);
      return;
    }
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
        credentials: "include",
      });

      if (res.ok) {
        setSaveStatus("saved");
      } else {
        setSaveStatus("error");
      }
    } catch {
      setSaveStatus("error");
    }
  };

  const commitProjectChange = (
    mutator: (curr: WebsiteProjectData) => WebsiteProjectData,
    undoGroupKey?: string | ((curr: WebsiteProjectData, next: WebsiteProjectData) => string | undefined)
  ) => {
    const current = projectRef.current;
    if (!current) return;

    const next = mutator(current);
    if (next === current) return;

    const resolvedKey =
      typeof undoGroupKey === "function" ? undoGroupKey(current, next) : undoGroupKey;

    const shouldGroup =
      Boolean(resolvedKey) && lastUndoGroupRef.current === resolvedKey;

    if (!shouldGroup) {
      const snapshot: WebsiteProjectData = JSON.parse(JSON.stringify(current));
      const nextStack = [...undoStackRef.current.slice(-24), snapshot];
      undoStackRef.current = nextStack;
      setUndoCount(nextStack.length);
    }

    if (undoGroupTimerRef.current) clearTimeout(undoGroupTimerRef.current);
    if (resolvedKey) {
      lastUndoGroupRef.current = resolvedKey;
      undoGroupTimerRef.current = setTimeout(() => {
        lastUndoGroupRef.current = null;
      }, 600);
    } else {
      lastUndoGroupRef.current = null;
    }

    projectRef.current = next;
    setProject(next);
    triggerAutosave(next);
  };

  const handleUndo = () => {
    if (undoStackRef.current.length === 0) return;
    const nextStack = [...undoStackRef.current];
    const previous = nextStack.pop();
    if (!previous) return;
    undoStackRef.current = nextStack;
    setUndoCount(nextStack.length);
    lastUndoGroupRef.current = null;
    projectRef.current = previous;
    setProject(previous);
    triggerAutosave(previous);
  };

  const handleUpdateProject = (updates: Partial<WebsiteProjectData>) => {
    const groupKey = `proj:${Object.keys(updates).sort().join(",")}`;
    commitProjectChange((curr) => ({ ...curr, ...updates }), groupKey);
  };

  const handleUpdateSection = (updatedSec: WebsiteSectionData) => {
    commitProjectChange((curr) => {
      const updatedSections = curr.sections.map((s) =>
        s.id === updatedSec.id ? updatedSec : s
      );
      return { ...curr, sections: updatedSections };
    }, `sec-obj:${updatedSec.id}`);
  };

  const handleUpdateSectionConfig = (sectionId: string, newConfig: Record<string, any>) => {
    commitProjectChange(
      (curr) => {
        const updatedSections = curr.sections.map((s) =>
          s.id === sectionId ? { ...s, config: { ...s.config, ...newConfig } } : s
        );
        const next: WebsiteProjectData = { ...curr, sections: updatedSections };
        if (Object.prototype.hasOwnProperty.call(newConfig, "relationshipStartDate")) {
          next.relationshipStartDate = newConfig.relationshipStartDate;
        }
        return next;
      },
      (curr, next) => {
        const prevCfg = (curr.sections.find((s) => s.id === sectionId)?.config || {}) as Record<string, unknown>;
        const nextCfg = (next.sections.find((s) => s.id === sectionId)?.config || {}) as Record<string, unknown>;
        const changedKeys = Object.keys(nextCfg).filter((k) => {
          const prevVal = prevCfg[k];
          const nextVal = nextCfg[k];
          if (prevVal === nextVal) return false;
          return JSON.stringify(prevVal) !== JSON.stringify(nextVal);
        });
        // Structural array length changes (adding/deleting reasons, cards, photos) always get their own undo step
        const hasArraySizeChange = changedKeys.some(
          (k) => Array.isArray(prevCfg[k]) && Array.isArray(nextCfg[k]) && (prevCfg[k] as unknown[]).length !== (nextCfg[k] as unknown[]).length
        );
        if (hasArraySizeChange || changedKeys.length === 0) return undefined;
        return `sec:${sectionId}:${changedKeys.sort().join(",")}`;
      }
    );
  };

  const toggleSectionVisibility = (secId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    commitProjectChange((curr) => {
      const updatedSections = curr.sections.map((s) =>
        s.id === secId ? { ...s, enabled: !s.enabled } : s
      );
      return { ...curr, sections: updatedSections };
    });
  };

  const moveSection = (index: number, direction: "up" | "down", e: React.MouseEvent) => {
    e.stopPropagation();
    commitProjectChange((curr) => {
      const newIdx = direction === "up" ? index - 1 : index + 1;
      if (newIdx < 0 || newIdx >= curr.sections.length) return curr;

      const reordered = [...curr.sections];
      const temp = reordered[index];
      reordered[index] = reordered[newIdx];
      reordered[newIdx] = temp;

      const updated = reordered.map((sec, i) => ({ ...sec, order: i }));
      return { ...curr, sections: updated };
    });
  };

  const duplicateSection = (secId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    commitProjectChange((curr) => {
      const target = curr.sections.find((s) => s.id === secId);
      if (!target) return curr;

      const cloned: WebsiteSectionData = {
        ...JSON.parse(JSON.stringify(target)),
        id: `sec-${Date.now()}`,
        title: `${cleanSectionTitle(target.title, target.type)} (Copy)`,
        order: curr.sections.length,
      };
      return { ...curr, sections: [...curr.sections, cloned] };
    });
  };

  const deleteSection = (secId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const curr = projectRef.current;
    if (!curr) return;
    if (curr.sections.length <= 1) {
      alert("At least one section must remain in your gift website.");
      return;
    }
    if (selectedSectionId === secId) {
      setSelectedSectionId(null);
    }
    commitProjectChange((c) => {
      const updated = c.sections.filter((s) => s.id !== secId);
      return { ...c, sections: updated };
    });
  };

  const handleTogglePublish = async () => {
    if (!project) return;

    if (isGuestMode) {
      saveGuestDraft(project);
      setGuestAuthIntent("publish");
      setIsGuestAuthModalOpen(true);
      return;
    }

    // If unpaid, trigger payment/publishing modal
    if (project.paymentStatus !== "paid") {
      setIsPricingModalOpen(true);
      return;
    }

    try {
      const action = project.status === "published" ? "unpublish" : "publish";
      const res = await fetch(`/api/projects/${id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
        credentials: "include",
      });

      if (res.status === 402) {
        setIsPricingModalOpen(true);
        return;
      }

      const data = await res.json();
      if (data.project) {
        projectRef.current = data.project;
        setProject(data.project);
      }
    } catch (err) {
      console.error("Publish toggle failed:", err);
    }
  };

  const getPublicShareUrl = () => {
    if (!project) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/gift/${project.slug}`;
  };

  const copyPublicUrl = () => {
    const url = getPublicShareUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const shareOnWhatsApp = () => {
    const url = getPublicShareUrl();
    if (!url || !project) return;
    const recipient = project.recipientName || "My Love";
    const text = `Hey ${recipient}! ❤️ I created a special interactive gift website just for you. Open this on your phone: ${url}`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, "_blank");
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50/40 p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-lg text-center space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-900">Unable to Open Studio</h2>
          <p className="text-xs text-stone-600">{loadError}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-full border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isClaimingGuestDraft || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50/40 text-rose-600 font-serif text-sm p-6 text-center">
        {isClaimingGuestDraft
          ? "Saving your draft to your ExpertoMemories cloud account..."
          : "Loading Visual Studio Editor..."}
      </div>
    );
  }

  const selectedSection =
    project.sections.find((s) => s.id === selectedSectionId) || null;

  const renderSectionControls = (sec: WebsiteSectionData) => {
    if (project.occasionType === "wedding") {
      return (
        <WeddingSectionControls
          project={project}
          selectedSection={sec}
          onUpdateProject={handleUpdateProject}
          onUpdateSectionConfig={handleUpdateSectionConfig}
        />
      );
    }
    if (project.occasionType === "birthday") {
      return (
        <BirthdaySectionControls
          project={project}
          selectedSection={sec}
          onUpdateProject={handleUpdateProject}
          onUpdateSectionConfig={handleUpdateSectionConfig}
        />
      );
    }
    if (project.occasionType === "love") {
      return (
        <LoveSectionControls
          project={project}
          selectedSection={sec}
          onUpdateProject={handleUpdateProject}
          onUpdateSectionConfig={handleUpdateSectionConfig}
        />
      );
    }
    if (project.occasionType === "anniversary") {
      return (
        <AnniversarySectionControls
          project={project}
          selectedSection={sec}
          onUpdateProject={handleUpdateProject}
          onUpdateSectionConfig={handleUpdateSectionConfig}
        />
      );
    }
    return (
      <SectionControls
        project={project}
        selectedSection={sec}
        onUpdateProject={handleUpdateProject}
        onUpdateSectionConfig={handleUpdateSectionConfig}
      />
    );
  };

  return (
    <div className="h-dvh w-full flex flex-col bg-stone-100 overflow-hidden font-sans">
      {/* 1. TOP BAR */}
      <header className="h-16 bg-white border-b border-stone-200 px-2 sm:px-4 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href={isGuestMode ? "/dashboard/create" : "/dashboard"}
            className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={isGuestMode ? "Back to Gift Creation" : "Return to Customer Dashboard"}
          >
            <ArrowLeft size={18} />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="font-serif font-bold text-xs sm:text-base text-stone-900 truncate max-w-[100px] sm:max-w-xs">
                {project.recipientName}
              </h1>

              {/* Status Pill */}
              <button
                type="button"
                onClick={handleTogglePublish}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wide uppercase transition-all shrink-0 ${
                  project.status === "published"
                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                    : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                }`}
              >
                {project.status === "published" ? <Globe size={10} /> : <Lock size={10} />}
                <span className="hidden xs:inline">{project.status === "published" ? "Live" : "Draft"}</span>
              </button>
            </div>
            <p className="text-[10px] text-stone-500 font-mono truncate max-w-[140px] sm:max-w-[200px] hidden xs:block">
              /gift/{project.slug}
            </p>
          </div>
        </div>

        {/* Viewport Switcher (Center on Desktop) */}
        <div className="hidden md:flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={`p-1.5 rounded-lg text-xs flex items-center gap-1 font-medium transition-all ${
              viewport === "mobile"
                ? "bg-white text-rose-600 shadow-sm font-bold"
                : "text-stone-600 hover:text-stone-900"
            }`}
            title="Mobile View (390px)"
          >
            <Smartphone size={15} />
            <span>Mobile</span>
          </button>

          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={`p-1.5 rounded-lg text-xs flex items-center gap-1 font-medium transition-all ${
              viewport === "desktop"
                ? "bg-white text-rose-600 shadow-sm font-bold"
                : "text-stone-600 hover:text-stone-900"
            }`}
            title="Desktop View (Full Width)"
          >
            <Monitor size={15} />
            <span>Desktop</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Undo Button */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoCount === 0}
            aria-label="Undo last edit"
            title={undoCount > 0 ? `Undo last edit (${undoCount} available)` : "Nothing to undo"}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-serif font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed min-h-[38px]"
          >
            <Undo2 size={14} className="text-stone-600" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          {/* Manual Save Button */}
          <button
            type="button"
            onClick={handleManualSave}
            disabled={saveStatus === "saving"}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-serif font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-50 min-h-[38px]"
            title="Save changes immediately"
          >
            <Save size={13} className={saveStatus === "saving" ? "animate-spin text-amber-500" : "text-stone-500"} />
            <span className="hidden sm:inline">
              {isGuestMode
                ? "Save to Cloud"
                : saveStatus === "saving"
                ? "Saving..."
                : saveStatus === "unsaved"
                ? "Save Now"
                : "Saved"}
            </span>
          </button>

          {/* Autosave Status */}
          <div className="text-[11px] font-mono text-stone-500 hidden md:block">
            {saveStatus === "saving" && <span className="text-amber-600 animate-pulse">Saving...</span>}
            {saveStatus === "saved" && (
              <span className="text-emerald-600">
                {isGuestMode ? "Saved on device ✓" : "Saved ✓"}
              </span>
            )}
            {saveStatus === "unsaved" && <span className="text-stone-400">Unsaved</span>}
            {saveStatus === "error" && <span className="text-rose-600">Save Failed</span>}
          </div>

          {/* WhatsApp Share & QR (if published) */}
          {project.status === "published" && (
            <>
              <button
                type="button"
                onClick={shareOnWhatsApp}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-serif font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm transition-all"
                title="Share on WhatsApp"
              >
                <MessageCircle size={13} />
                <span className="hidden md:inline">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                title="View Gift QR Code"
              >
                <QrCode size={16} />
              </button>

              {/* Copy Public Link (Strictly when published) */}
              <button
                type="button"
                onClick={copyPublicUrl}
                className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                title="Copy Public Web Link"
              >
                {copiedUrl ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </>
          )}

          {/* Desktop Full Preview Button (includes opening animation & all sections) */}
          <button
            type="button"
            onClick={() => setIsOpeningPreviewActive(true)}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-serif font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-all min-h-[38px]"
            title="Preview complete gift experience including opening animation"
          >
            <Eye size={13} />
            <span>Preview</span>
          </button>

          {/* Publish CTA */}
          <button
            type="button"
            onClick={handleTogglePublish}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-serif font-bold text-xs transition-all shadow-md flex items-center gap-1.5 ${
              project.status === "published"
                ? "bg-stone-800 hover:bg-stone-900 text-white"
                : project.paymentStatus === "paid"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-rose-500 hover:bg-rose-600 text-white hover:scale-105"
            }`}
          >
            {project.status === "published" ? (
              <>
                <Globe size={12} />
                <span>Live</span>
              </>
            ) : project.paymentStatus === "paid" ? (
              <>
                <Sparkles size={12} />
                <span>Publish</span>
              </>
            ) : (
              <>
                <Sparkles size={12} />
                <span>Publish &amp; Pay</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Top Control Bar (<1024px) */}
      <div className="lg:hidden h-12 bg-white border-b border-stone-200 px-2.5 sm:px-3 flex items-center justify-between gap-2 shrink-0 select-none z-30">
        {/* Edit / Preview Segmented Control */}
        <div className="flex p-0.5 bg-stone-100 rounded-xl gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMode("edit")}
            className={`px-3 py-1.5 rounded-lg font-serif font-semibold text-xs flex items-center justify-center gap-1.5 transition-all min-h-[36px] ${
              mobileMode === "edit"
                ? "bg-white text-rose-600 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMode("preview");
              setMobileSheetOpen(false);
            }}
            className={`px-3 py-1.5 rounded-lg font-serif font-semibold text-xs flex items-center justify-center gap-1.5 transition-all min-h-[36px] ${
              mobileMode === "preview"
                ? "bg-white text-rose-600 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Eye size={13} />
            <span>Preview</span>
          </button>
        </div>

        {/* Save Status & Quick Customize Trigger */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[10px] font-mono shrink-0">
            {saveStatus === "saving" && <span className="text-amber-600">Saving…</span>}
            {saveStatus === "saved" && <span className="text-emerald-700">Saved ✓</span>}
            {saveStatus === "unsaved" && <span className="text-stone-500">Unsaved</span>}
            {saveStatus === "error" && (
              <button
                type="button"
                onClick={handleManualSave}
                className="text-rose-600 font-bold underline"
              >
                Save Failed
              </button>
            )}
          </span>

          {mobileMode === "edit" && (
            <button
              type="button"
              onClick={() => {
                setMobileTapInfo(null);
                setMobileSheetCollapsed(false);
                setMobileSheetOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-serif font-bold min-h-[36px] shrink-0"
              aria-label="Open sections and settings sheet"
            >
              <Sliders size={13} />
              <span>Sections</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. MAIN BODY (SPLIT VIEW ON DESKTOP, LIVE PREVIEW FIRST ON MOBILE) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT SIDEBAR: WORKSPACE TABS (Desktop >= 1024px) */}
        <aside className="hidden lg:flex w-80 bg-white border-r border-stone-200 flex-col shrink-0 z-20 transition-all duration-300">
          {/* Top Quick-Switch Tabs */}
          <div className="p-2 border-b border-stone-200 bg-stone-50/70 flex items-center justify-around gap-1 text-[11px] font-serif">
            <button
              type="button"
              onClick={() => setActiveEditorTab("sections")}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                activeEditorTab === "sections"
                  ? "bg-white text-rose-600 shadow-xs font-bold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Storyline & Sections"
            >
              <Layers size={14} />
              <span className="text-[10px]">Sections</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveEditorTab("details")}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                activeEditorTab === "details"
                  ? "bg-white text-rose-600 shadow-xs font-bold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Names & Details"
            >
              <User size={14} />
              <span className="text-[10px]">Names</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveEditorTab("theme")}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                activeEditorTab === "theme"
                  ? "bg-white text-rose-600 shadow-xs font-bold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Theme & Colors"
            >
              <Palette size={14} />
              <span className="text-[10px]">Theme</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveEditorTab("music")}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                activeEditorTab === "music"
                  ? "bg-white text-rose-600 shadow-xs font-bold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Music & Audio"
            >
              <Music size={14} />
              <span className="text-[10px]">Music</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveEditorTab("privacy")}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                activeEditorTab === "privacy"
                  ? "bg-white text-rose-600 shadow-xs font-bold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
              title="Password & Gate"
            >
              <Lock size={14} />
              <span className="text-[10px]">Privacy</span>
            </button>
          </div>

          {/* TAB 1: SECTIONS LIST */}
          {activeEditorTab === "sections" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-3 border-b border-stone-100 flex items-center justify-between">
                <span className="font-serif font-bold text-xs uppercase tracking-wider text-stone-600">
                  Sections &amp; Storyline
                </span>
                <span className="text-[10px] font-mono text-stone-400">
                  {project.sections.length} total
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {project.sections.map((sec, idx) => {
                  const isSelected = selectedSectionId === sec.id;
                  const seqNum = getSequentialVisibleIndex(project.sections, sec.id);
                  const displayTitle = cleanSectionTitle(sec.title, sec.type);
                  return (
                    <div
                      key={sec.id}
                      data-section-id={sec.id}
                      onClick={() => {
                        setSelectedSectionId(sec.id);
                        scrollSectionIntoView(sec.id);
                      }}
                      className={`group relative p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "bg-rose-50/80 border-rose-300 shadow-sm"
                          : !sec.enabled
                          ? "bg-stone-50/70 border-stone-200/50 opacity-65"
                          : "bg-white border-stone-200/70 hover:border-stone-300 hover:bg-stone-50/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 ${
                            isSelected
                              ? "bg-rose-500 text-white font-bold"
                              : seqNum === null
                              ? "bg-stone-100 text-stone-400"
                              : "bg-stone-100 text-stone-600 font-semibold"
                          }`}
                          title={seqNum === null ? "Hidden section" : `Section ${seqNum}`}
                        >
                          {seqNum ?? "—"}
                        </div>
                        <div className="truncate">
                          <p
                            className={`text-xs truncate font-serif ${
                              isSelected ? "font-bold text-rose-950" : "font-medium text-stone-800"
                            }`}
                          >
                            {displayTitle}
                          </p>
                          <p className="text-[9px] font-mono text-stone-400 uppercase tracking-wider">
                            {sec.type}
                          </p>
                        </div>
                      </div>

                      {/* Quick Action Icons */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => moveSection(idx, "up", e)}
                          disabled={idx === 0}
                          className="p-1 hover:text-stone-900 disabled:opacity-20 text-stone-400"
                          title="Move Up"
                        >
                          <ChevronUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => moveSection(idx, "down", e)}
                          disabled={idx === project.sections.length - 1}
                          className="p-1 hover:text-stone-900 disabled:opacity-20 text-stone-400"
                          title="Move Down"
                        >
                          <ChevronDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleSectionVisibility(sec.id, e)}
                          className={`p-1 hover:text-stone-900 ${
                            sec.enabled ? "text-stone-400" : "text-rose-400"
                          }`}
                          title={sec.enabled ? "Hide from Website" : "Show on Website"}
                        >
                          {sec.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 border-t border-stone-100 bg-stone-50/50">
                <p className="text-[10px] text-stone-400 text-center font-serif">
                  Click any section to customize text, photos, and secrets.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: NAMES & DETAILS */}
          {activeEditorTab === "details" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
              <h3 className="font-serif font-bold text-sm text-stone-900 mb-1">
                Recipient &amp; Story Details
              </h3>
              <p className="text-[11px] text-stone-500 mb-3">
                Configure who this gift is created for and their personalised titles.
              </p>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Gift Recipient Name</label>
                <input
                  type="text"
                  value={project.recipientName}
                  onChange={(e) => handleUpdateProject({ recipientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Sender Name (Your Name)</label>
                <input
                  type="text"
                  value={project.senderName}
                  onChange={(e) => handleUpdateProject({ senderName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Website Project Title</label>
                <input
                  type="text"
                  value={project.title}
                  onChange={(e) => handleUpdateProject({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Website Link Slug</label>
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-mono text-stone-400">/gift/</span>
                  <input
                    type="text"
                    value={project.slug}
                    onChange={(e) =>
                      handleUpdateProject({
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              {project.occasionType === "birthday" && (
                <>
                  <div className="pt-2 border-t border-stone-100">
                    <label className="block text-stone-700 font-semibold mb-1">Birthday Date</label>
                    <input
                      type="text"
                      placeholder="e.g. November 25th or Today"
                      value={project.birthdayDate || ""}
                      onChange={(e) => handleUpdateProject({ birthdayDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-700 font-semibold mb-1">Age Milestone (Years)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 25"
                      value={project.age || ""}
                      onChange={(e) => handleUpdateProject({ age: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </>
              )}

              {(project.occasionType === "anniversary" ||
                project.occasionType === "love") && (
                <>
                  <div className="pt-2 border-t border-stone-100">
                    <label className="block text-stone-700 font-semibold mb-1">Special Date (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. October 14th"
                      value={project.anniversaryDate || ""}
                      onChange={(e) => handleUpdateProject({ anniversaryDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-700 font-semibold mb-1">Years Celebrated</label>
                    <input
                      type="number"
                      min="0"
                      value={project.yearsTogether ?? 1}
                      onChange={(e) => handleUpdateProject({ yearsTogether: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: THEME & COLOR PALETTE */}
          {activeEditorTab === "theme" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
              <div>
                <h3 className="font-serif font-bold text-sm text-stone-900 mb-1">
                  Color Palette &amp; Mood
                </h3>
                <p className="text-[11px] text-stone-500 mb-4">
                  Tap any colorway to instantly re-theme your entire website live.
                </p>
              </div>

              <div className="space-y-2.5">
                {(project.occasionType === "wedding"
                  ? [
                      { id: "royal-crimson", name: "Royal Crimson & Gold 👑", color: "#7a1c2d", desc: "Palatial deep maroon with metallic gold foil" },
                      { id: "marigold-sindoor", name: "Marigold & Sindoor 🌼", color: "#d97706", desc: "Vibrant auspicious saffron and vermilion" },
                      { id: "shahi-emerald", name: "Shahi Emerald 💎", color: "#065f46", desc: "Regal jewel emerald with antique gold filigree" },
                      { id: "golden-anand", name: "Golden Sunrise ☀️", color: "#b45309", desc: "Warm royal amber and luminous ivory" },
                      { id: "cathedral-rose", name: "Cathedral Rose 🌹", color: "#e11d48", desc: "Delicate blush pink & poetic romantic warmth" },
                      { id: "minimal-linen", name: "Modern Minimal Linen 🕊️", color: "#78716c", desc: "Architectural gatefold, taupe & crisp linen" },
                      { id: "botanical-sage", name: "Botanical Sage 🌿", color: "#059669", desc: "Wildflower blooms, watercolor petals & eucalyptus" },
                      { id: "coastal-azure", name: "Coastal Azure 🌊", color: "#0284c7", desc: "Tropical coastal sunsets & sea salt ivory" },
                    ]
                  : project.occasionType === "birthday"
                  ? [
                      { id: "golden-champagne", name: "Golden Champagne 🥂", color: "#f59e0b", desc: "Warm champagne, ivory silk & candles" },
                      { id: "blush-wonderland", name: "Blush Wonderland 🎀", color: "#ec4899", desc: "Delicate blush pink & party glitter" },
                      { id: "peachy-celebration", name: "Peachy Celebration 🍑", color: "#f97316", desc: "Sweet apricot, coral & warm joy" },
                      { id: "midnight-sparkle", name: "Midnight Sparkle 🎆", color: "#3b0764", desc: "Velvet midnight sky & neon gold sparks" },
                    ]
                  : project.occasionType === "love"
                  ? [
                      { id: "burgundy-velvet", name: "Burgundy Velvet 🍷", color: "#722f37", desc: "Deep royal wine, velvet romance & warm gold" },
                      { id: "rose-blush", name: "Rose Blush 🌹", color: "#f43f5e", desc: "Delicate blush pink & poetic romantic warmth" },
                      { id: "midnight-starlight", name: "Midnight Starlight ✨", color: "#111326", desc: "Obsidian night sky & glowing constellations" },
                      { id: "champagne-romance", name: "Champagne Romance 🥂", color: "#d97706", desc: "Timeless ivory elegance & bespoke luxury" },
                    ]
                  : project.occasionType === "anniversary"
                  ? [
                      { id: "pink-paradise", name: "Pink Paradise 🎀", color: "#ec4899", desc: "Soft romantic pinks & blushes" },
                      { id: "golden-forever", name: "Golden Forever ✨", color: "#f59e0b", desc: "Warm champagne & golden accents" },
                      { id: "our-universe", name: "Our Universe 🌌", color: "#4f46e5", desc: "Deep starlight midnight tones" },
                      { id: "sunset-love", name: "Sunset Love 🌅", color: "#f97316", desc: "Warm coral & golden hour hues" },
                    ]
                  : [
                      { id: "cotton-candy", name: "Cotton Candy", color: "#ffb6c1", desc: "Sweet pink & gentle marshmallow" },
                      { id: "lavender-dreams", name: "Lavender Dreams", color: "#e6e6fa", desc: "Calming lavender & soft purple" },
                      { id: "peachy-love", name: "Peachy Love", color: "#ffd1b3", desc: "Warm peach & apricot tones" },
                      { id: "midnight-hearts", name: "Midnight Hearts", color: "#2b1055", desc: "Moody velvet night & neon rose" },
                    ]
                ).map((t) => {
                  const isActive = project.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleUpdateProject({ theme: t.id as ThemeId })}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        isActive
                          ? "bg-rose-50/80 border-rose-400 shadow-xs"
                          : "bg-white border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-6 h-6 rounded-full shadow-inner shrink-0"
                          style={{ backgroundColor: t.color }}
                        />
                        <div>
                          <p className={`font-serif font-bold text-xs ${isActive ? "text-rose-950" : "text-stone-900"}`}>
                            {t.name}
                          </p>
                          <p className="text-[10px] text-stone-400">{t.desc}</p>
                        </div>
                      </div>
                      {isActive && <Check size={16} className="text-rose-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: MUSIC & SOUND */}
          {activeEditorTab === "music" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
              <div>
                <h3 className="font-serif font-bold text-sm text-stone-900 mb-1">
                  Background Soundtrack
                </h3>
                <p className="text-[11px] text-stone-500 mb-4">
                  Add a tender acoustic melody that plays when your recipient views the website.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-serif font-semibold text-stone-800 block">Enable Background Audio</span>
                  <span className="text-[10px] text-stone-400">Visitor taps to play on mobile</span>
                </div>
                <input
                  type="checkbox"
                  checked={project.audioSettings?.enabled ?? true}
                  onChange={(e) =>
                    handleUpdateProject({
                      audioSettings: {
                        ...project.audioSettings,
                        enabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 text-rose-500 rounded focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Song Title</label>
                <input
                  type="text"
                  value={project.audioSettings?.title || ""}
                  onChange={(e) =>
                    handleUpdateProject({
                      audioSettings: {
                        ...project.audioSettings,
                        title: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Can't Help Falling in Love"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <MediaUploader
                  label="Upload Custom Song (MP3 / WAV)"
                  currentUrl={project.audioSettings?.backgroundMusicUrl || ""}
                  onUploadSuccess={(url) =>
                    handleUpdateProject({
                      audioSettings: {
                        ...project.audioSettings,
                        backgroundMusicUrl: url,
                        enabled: true,
                      },
                    })
                  }
                  accept="audio/*"
                  projectSlug={project.slug}
                  helpText="Upload an audio file (up to 25MB) or paste a link below"
                />
                <input
                  type="text"
                  value={project.audioSettings?.backgroundMusicUrl || ""}
                  onChange={(e) =>
                    handleUpdateProject({
                      audioSettings: {
                        ...project.audioSettings,
                        backgroundMusicUrl: e.target.value,
                      },
                    })
                  }
                  placeholder="Or paste audio URL https://.../song.mp3"
                  className="w-full mt-2 px-3 py-2 rounded-xl border border-stone-300 text-xs font-mono"
                />
              </div>
            </div>
          )}

          {/* TAB 5: PRIVACY & PASSWORD */}
          {activeEditorTab === "privacy" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
              <div>
                <h3 className="font-serif font-bold text-sm text-stone-900 mb-1">
                  Privacy &amp; Password Gate
                </h3>
                <p className="text-[11px] text-stone-500 mb-4">
                  Keep your personal letters and photos completely private with a secret passphrase.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-serif font-semibold text-stone-800 block">Password Protection</span>
                  <span className="text-[10px] text-stone-400">Visitors must enter passphrase</span>
                </div>
                <input
                  type="checkbox"
                  checked={project.isPasswordProtected || false}
                  onChange={(e) =>
                    handleUpdateProject({
                      isPasswordProtected: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-rose-500 rounded focus:ring-rose-400"
                />
              </div>

              {project.isPasswordProtected && (
                <>
                  <div>
                    <label className="block text-stone-700 font-semibold mb-1">Secret Passphrase</label>
                    <input
                      type="password"
                      placeholder="Enter new secret password..."
                      onChange={(e) =>
                        handleUpdateProject({
                          password: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <span className="text-[10px] text-stone-400 mt-0.5 block">
                      Leave blank if keeping previous password.
                    </span>
                  </div>

                  <div>
                    <label className="block text-stone-700 font-semibold mb-1">Password Hint</label>
                    <input
                      type="text"
                      value={project.passwordHint || ""}
                      onChange={(e) =>
                        handleUpdateProject({
                          passwordHint: e.target.value,
                        })
                      }
                      placeholder="e.g. The place we first had coffee"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </>
              )}

              <div className="pt-3 border-t border-stone-100">
                <span className="font-serif font-semibold text-stone-800 block mb-1">Custom Web Domain</span>
                <p className="text-[11px] text-stone-500 leading-relaxed mb-2">
                  Connect your own romantic domain (e.g. <code>maya-and-daniel.love</code>) through the customer dashboard anytime.
                </p>
                {project.customDomain?.domainName ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-blue-50 text-blue-700 border border-blue-200">
                    <Globe size={11} /> {project.customDomain.domainName} ({project.customDomain.status})
                  </span>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 text-xs text-rose-600 font-semibold hover:underline"
                  >
                    Configure in Dashboard &rarr;
                  </Link>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* CENTER: LIVE WEBSITE PREVIEW (Primary workspace on mobile & center on desktop) */}
        <main
          className={`flex-1 bg-stone-100 overflow-y-auto flex items-start justify-center p-2 sm:p-6 lg:p-8 ${
            mobileMode === "edit" && mobileSheetOpen && !mobileSheetCollapsed
              ? "pb-[58dvh] lg:pb-8"
              : "pb-16 lg:pb-8"
          }`}
        >
          <div
            className={`transition-all duration-300 bg-white rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl border border-stone-200 overflow-hidden relative flex flex-col ${
              viewport === "mobile"
                ? "w-full max-w-[390px] min-h-[720px] sm:min-h-[780px] is-mobile-preview"
                : "w-full min-h-[900px] max-w-5xl"
            }`}
          >
            {/* Mobile Edit Mode Helper Banner */}
            {mobileMode === "edit" && !mobileSheetOpen && (
              <div className="lg:hidden px-3 py-1.5 bg-rose-50/95 border-b border-rose-100 text-[11px] font-serif text-rose-900 flex items-center justify-center gap-1.5 text-center">
                <Pencil size={11} className="text-rose-600 shrink-0" />
                <span>Tap any heading, message, photo, or date below to edit</span>
              </div>
            )}

            {/* Mock Device Bezel (Mobile Viewport Only) */}
            {viewport === "mobile" && (
              <div className="h-6 bg-stone-900 flex items-center justify-center shrink-0">
                <div className="w-16 h-3 bg-stone-800 rounded-full" />
              </div>
            )}

            {/* Embedded Live Renderer (shows full opening & sections when mobileMode === "preview") */}
            <div
              ref={canvasScrollRef}
              onClickCapture={handleMobilePreviewTapCapture}
              className={`flex-1 w-full bg-[#FAF5F0] overflow-y-auto relative ${
                mobileMode === "edit" ? "lg:cursor-default cursor-pointer" : ""
              }`}
            >
              <CanvasErrorBoundary>
                {project.occasionType === "wedding" ? (
                  <WeddingRenderer project={project} previewMode={mobileMode !== "preview"} />
                ) : project.occasionType === "birthday" ? (
                  <BirthdayRenderer project={project} previewMode={mobileMode !== "preview"} />
                ) : project.occasionType === "love" ? (
                  <LoveRenderer project={project} previewMode={mobileMode !== "preview"} viewport={viewport} />
                ) : project.occasionType === "anniversary" ? (
                  <AnniversaryRenderer project={project} previewMode={mobileMode !== "preview"} />
                ) : (
                  <ApologyRenderer project={project} previewMode={mobileMode !== "preview"} />
                )}
              </CanvasErrorBoundary>
            </div>
          </div>
        </main>

        {/* RIGHT SIDEBAR: SELECTED SECTION CONTROLS (Desktop >= 1024px) */}
        <aside className="hidden lg:flex w-96 bg-white border-l border-stone-200 flex-col shrink-0 z-20 transition-all duration-300">
          {selectedSection ? (
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedSectionId(null)}
                    className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                    title="Back to Sections List"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-stone-900">
                      {selectedSection.title}
                    </h3>
                    <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">
                      Customize Section Settings
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSectionId(null)}
                  className="text-stone-400 hover:text-stone-700 text-xs font-serif"
                >
                  Close
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {renderSectionControls(selectedSection)}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center text-stone-400 font-serif">
              <Sparkles size={28} className="text-rose-400 mb-3 animate-pulse" />
              <h4 className="font-bold text-stone-700 text-sm mb-1">Select A Section</h4>
              <p className="text-xs max-w-[200px] leading-relaxed">
                Click any section from the left sidebar to edit headings, personal notes, photos, and music.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* MOBILE FLOATING RETURN-TO-EDIT PILL (Preview Mode Only) */}
      {mobileMode === "preview" && (
        <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[70] pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={() => setMobileMode("edit")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900/95 text-white text-xs font-serif font-bold shadow-xl border border-stone-700/80 backdrop-blur-md active:scale-95 transition-transform min-h-[44px]"
          >
            <Pencil size={14} className="text-rose-300" />
            <span>Back to Edit</span>
          </button>
        </div>
      )}

      {/* MOBILE BOTTOM EDITING SHEET (<1024px, Edit Mode Only) */}
      {mobileMode === "edit" && mobileSheetOpen && (
        <section
          id="mobile-editor-sheet"
          aria-label="Mobile Editor Controls"
          className={`lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white rounded-t-3xl border-t border-stone-200 shadow-[0_-12px_40px_rgba(0,0,0,0.16)] flex flex-col pb-[env(safe-area-inset-bottom)] transition-all duration-200 ${
            mobileSheetCollapsed ? "max-h-[60px]" : "max-h-[min(56dvh,calc(100dvh-112px))]"
          }`}
        >
          {/* Sheet Header — when collapsed, anchor Done & Expand on the left so bottom-right Netlify badge never overlaps Done */}
          <div
            className={`px-3.5 py-2.5 border-b border-stone-100 flex items-center gap-2 shrink-0 ${
              mobileSheetCollapsed ? "justify-start" : "justify-between"
            }`}
          >
            <div
              className={`flex items-center gap-1.5 shrink-0 ${
                mobileSheetCollapsed ? "order-first" : "order-last"
              }`}
            >
              {!mobileSheetCollapsed && (
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoCount === 0}
                  aria-label="Undo last edit"
                  title={undoCount > 0 ? `Undo (${undoCount})` : "Nothing to undo"}
                  className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 disabled:opacity-35 disabled:cursor-not-allowed min-w-[38px] min-h-[38px] flex items-center justify-center"
                >
                  <Undo2 size={15} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileSheetCollapsed((prev) => !prev)}
                className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 min-w-[38px] min-h-[38px] flex items-center justify-center"
                aria-label={mobileSheetCollapsed ? "Expand editing panel" : "Collapse editing panel"}
                title={mobileSheetCollapsed ? "Expand" : "Collapse"}
              >
                {mobileSheetCollapsed ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileSheetOpen(false);
                  setMobileSheetCollapsed(false);
                  clearTapHighlight();
                }}
                className="px-3.5 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-serif font-bold min-h-[40px] inline-flex items-center gap-1 shadow-xs"
              >
                <Check size={13} />
                <span>Done</span>
              </button>
            </div>

            <div className="flex items-center gap-2 min-w-0 flex-1">
              {selectedSection && !mobileSheetCollapsed && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSectionId(null);
                    setMobileTapInfo(null);
                    clearTapHighlight();
                  }}
                  className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
                  aria-label="Back to sections and settings"
                  title="All Sections & Settings"
                >
                  <ArrowLeft size={16} />
                </button>
              )}
              <div className="min-w-0">
                <p className="text-xs font-serif font-bold text-stone-900 truncate">
                  {selectedSection
                    ? mobileTapInfo
                      ? `Editing ${mobileTapInfo.fieldLabel}`
                      : (() => {
                          const n = getSequentialVisibleIndex(project.sections, selectedSection.id);
                          const t = cleanSectionTitle(selectedSection.title, selectedSection.type);
                          return n !== null ? `${n}. ${t}` : t;
                        })()
                    : "Customize Gift"}
                </p>
                <p className="text-[10px] font-mono text-stone-400 truncate">
                  {selectedSection
                    ? cleanSectionTitle(mobileTapInfo?.sectionTitle, selectedSection.type)
                    : "Sections, Names, Theme & Music"}
                </p>
              </div>
            </div>
          </div>

          {/* Sheet Scrollable Body */}
          {!mobileSheetCollapsed && (
            <div
              ref={mobileSheetBodyRef}
              className="flex-1 overflow-y-auto overscroll-contain p-4 pb-20 space-y-4"
            >
              {selectedSection ? (
                renderSectionControls(selectedSection)
              ) : (
                <div className="space-y-4">
                  {/* Quick Tab Switcher */}
                  <div className="grid grid-cols-5 gap-1 p-1 bg-stone-100 rounded-xl text-[10px] font-serif">
                    {(
                      [
                        { id: "sections", label: "Sections", icon: <Layers size={13} /> },
                        { id: "details", label: "Names", icon: <User size={13} /> },
                        { id: "theme", label: "Theme", icon: <Palette size={13} /> },
                        { id: "music", label: "Music", icon: <Music size={13} /> },
                        { id: "privacy", label: "Privacy", icon: <Lock size={13} /> },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveEditorTab(t.id)}
                        className={`py-2 px-1 rounded-lg flex flex-col items-center gap-0.5 min-h-[44px] justify-center ${
                          activeEditorTab === t.id
                            ? "bg-white text-rose-600 shadow-xs font-bold"
                            : "text-stone-600"
                        }`}
                      >
                        {t.icon}
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>

                  {activeEditorTab === "sections" && (
                    <div className="space-y-2">
                      {project.sections.map((sec) => {
                        const seqNum = getSequentialVisibleIndex(project.sections, sec.id);
                        const displayTitle = cleanSectionTitle(sec.title, sec.type);
                        return (
                          <div
                            key={sec.id}
                            onClick={() => {
                              setSelectedSectionId(sec.id);
                              setMobileTapInfo(null);
                              scrollSectionIntoView(sec.id);
                            }}
                            className={`p-3 rounded-2xl border bg-white flex items-center justify-between gap-2 min-h-[48px] cursor-pointer active:bg-rose-50/60 ${
                              sec.enabled ? "border-stone-200" : "border-stone-200/60 opacity-65"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-6 h-6 rounded-full text-[11px] font-mono flex items-center justify-center shrink-0 ${
                                  seqNum === null
                                    ? "bg-stone-100 text-stone-400"
                                    : "bg-stone-100 text-stone-700 font-semibold"
                                }`}
                                title={seqNum === null ? "Hidden section" : `Section ${seqNum}`}
                              >
                                {seqNum ?? "—"}
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-serif font-semibold text-stone-900 truncate">
                                  {displayTitle}
                                </p>
                                <p className="text-[10px] font-mono text-stone-400 truncate">
                                  {sec.type}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => toggleSectionVisibility(sec.id, e)}
                              className={`p-2 rounded-lg min-w-[40px] min-h-[40px] flex items-center justify-center ${
                                sec.enabled ? "text-stone-500" : "text-rose-500"
                              }`}
                              aria-label={sec.enabled ? "Hide section" : "Show section"}
                            >
                              {sec.enabled ? <Eye size={15} /> : <EyeOff size={15} />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeEditorTab === "details" && (
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-stone-700 font-semibold mb-1">Gift Recipient Name</label>
                        <input
                          type="text"
                          value={project.recipientName}
                          onChange={(e) => handleUpdateProject({ recipientName: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                      <div>
                        <label className="block text-stone-700 font-semibold mb-1">Sender Name</label>
                        <input
                          type="text"
                          value={project.senderName}
                          onChange={(e) => handleUpdateProject({ senderName: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                      <div>
                        <label className="block text-stone-700 font-semibold mb-1">Website Title</label>
                        <input
                          type="text"
                          value={project.title}
                          onChange={(e) => handleUpdateProject({ title: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                    </div>
                  )}

                  {activeEditorTab === "theme" && (
                    <div className="space-y-2 text-xs">
                      {(project.occasionType === "wedding"
                        ? [
                            { id: "royal-crimson", name: "Royal Crimson & Gold 👑", color: "#7a1c2d" },
                            { id: "marigold-sindoor", name: "Marigold & Sindoor 🌼", color: "#d97706" },
                            { id: "shahi-emerald", name: "Shahi Emerald 💎", color: "#065f46" },
                            { id: "coastal-azure", name: "Coastal Azure 🌊", color: "#0284c7" },
                          ]
                        : project.occasionType === "birthday"
                        ? [
                            { id: "golden-champagne", name: "Golden Champagne 🥂", color: "#f59e0b" },
                            { id: "blush-wonderland", name: "Blush Wonderland 🎀", color: "#ec4899" },
                            { id: "peachy-celebration", name: "Peachy Celebration 🍑", color: "#f97316" },
                            { id: "midnight-sparkle", name: "Midnight Sparkle 🎆", color: "#3b0764" },
                          ]
                        : project.occasionType === "love"
                        ? [
                            { id: "burgundy-velvet", name: "Burgundy Velvet 🍷", color: "#722f37" },
                            { id: "rose-blush", name: "Rose Blush 🌹", color: "#f43f5e" },
                            { id: "midnight-starlight", name: "Midnight Starlight ✨", color: "#111326" },
                            { id: "champagne-romance", name: "Champagne Romance 🥂", color: "#d97706" },
                          ]
                        : project.occasionType === "anniversary"
                        ? [
                            { id: "pink-paradise", name: "Pink Paradise 🎀", color: "#ec4899" },
                            { id: "golden-forever", name: "Golden Forever ✨", color: "#f59e0b" },
                            { id: "our-universe", name: "Our Universe 🌌", color: "#4f46e5" },
                            { id: "sunset-love", name: "Sunset Love 🌅", color: "#f97316" },
                          ]
                        : [
                            { id: "cotton-candy", name: "Cotton Candy", color: "#ffb6c1" },
                            { id: "lavender-dreams", name: "Lavender Dreams", color: "#e6e6fa" },
                            { id: "peachy-love", name: "Peachy Love", color: "#ffd1b3" },
                            { id: "midnight-hearts", name: "Midnight Hearts", color: "#2b1055" },
                          ]
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleUpdateProject({ theme: t.id as ThemeId })}
                          className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between min-h-[48px] ${
                            project.theme === t.id
                              ? "bg-rose-50/80 border-rose-400 font-bold"
                              : "bg-white border-stone-200"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-5 h-5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                            <span className="font-serif text-xs">{t.name}</span>
                          </span>
                          {project.theme === t.id && <Check size={15} className="text-rose-600" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeEditorTab === "music" && (
                    <div className="space-y-3 text-xs">
                      <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200 min-h-[48px]">
                        <span className="font-serif font-semibold text-stone-800">Enable Background Audio</span>
                        <input
                          type="checkbox"
                          checked={project.audioSettings?.enabled ?? true}
                          onChange={(e) =>
                            handleUpdateProject({
                              audioSettings: { ...project.audioSettings, enabled: e.target.checked },
                            })
                          }
                          className="w-4 h-4 text-rose-500 rounded"
                        />
                      </label>
                      <MediaUploader
                        label="Upload Custom Song (MP3 / WAV)"
                        currentUrl={project.audioSettings?.backgroundMusicUrl || ""}
                        onUploadSuccess={(url) =>
                          handleUpdateProject({
                            audioSettings: {
                              ...project.audioSettings,
                              backgroundMusicUrl: url,
                              enabled: true,
                            },
                          })
                        }
                        accept="audio/*"
                        projectSlug={project.slug}
                      />
                    </div>
                  )}

                  {activeEditorTab === "privacy" && (
                    <div className="space-y-3 text-xs">
                      <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200 min-h-[48px]">
                        <span className="font-serif font-semibold text-stone-800">Password Protection</span>
                        <input
                          type="checkbox"
                          checked={project.isPasswordProtected || false}
                          onChange={(e) => handleUpdateProject({ isPasswordProtected: e.target.checked })}
                          className="w-4 h-4 text-rose-500 rounded"
                        />
                      </label>
                      {project.isPasswordProtected && (
                        <div>
                          <label className="block text-stone-700 font-semibold mb-1">Secret Passphrase</label>
                          <input
                            type="password"
                            placeholder="Enter new secret password..."
                            onChange={(e) => handleUpdateProject({ password: e.target.value })}
                            className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs font-mono"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. PUBLISH & PRICING MODAL */}
      {isPricingModalOpen && (
        <PublishPricingModal
          isOpen={isPricingModalOpen}
          project={project}
          onClose={() => setIsPricingModalOpen(false)}
          onPaymentSuccess={(updatedProject) => {
            setProject(updatedProject);
            setIsPricingModalOpen(false);
          }}
        />
      )}

      {/* 4. QR CODE MODAL */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl relative">
            <h3 className="font-serif font-bold text-lg text-stone-900 mb-1">
              Gift Box QR Code 🎁
            </h3>
            <p className="text-xs text-stone-500 mb-6">
              Print this QR code or slide it into a card. When {project.recipientName} scans it, their special website opens instantly!
            </p>

            <div className="bg-stone-50 border border-stone-200 p-4 rounded-2xl flex items-center justify-center mx-auto mb-6 w-48 h-48">
              {/* Responsive SVG QR rendering */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  getPublicShareUrl()
                )}`}
                alt="Website QR Code"
                className="w-40 h-40 rounded-lg shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={copyPublicUrl}
                className="w-full py-2.5 rounded-full text-xs font-serif font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md transition-all"
              >
                {copiedUrl ? "Copied Link ✓" : "Copy Web Link"}
              </button>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="w-full py-2 rounded-full text-xs font-serif text-stone-500 hover:text-stone-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. LIVE OPENING CEREMONY PREVIEW MODAL */}
      {isOpeningPreviewActive && (
        <div className="fixed inset-0 z-[100] bg-stone-950/95 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-6 animate-fadeIn">
          {/* Top Control Bar */}
          <div className="w-full max-w-4xl bg-stone-900 border border-stone-800 rounded-2xl px-4 py-3 flex items-center justify-between mb-3 text-white shadow-xl shrink-0 relative z-30">
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-serif font-bold text-sm">🎬 Invitation Opening Preview</span>
              <span className="text-[10px] text-stone-400 hidden sm:inline">
                (Experience authentic interactive animations &amp; audio)
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Viewport switch */}
              <div className="hidden sm:flex bg-stone-800 rounded-xl p-0.5 border border-stone-700">
                <button
                  type="button"
                  data-modal-viewport="mobile"
                  onClick={() => setOpeningPreviewViewport("mobile")}
                  className={`px-2.5 py-1 text-xs rounded-lg font-serif transition ${
                    openingPreviewViewport === "mobile"
                      ? "bg-amber-500 text-white font-bold"
                      : "text-stone-400 hover:text-white"
                  }`}
                >
                  <Smartphone size={13} className="inline mr-1" /> Mobile
                </button>
                <button
                  type="button"
                  data-modal-viewport="desktop"
                  onClick={() => setOpeningPreviewViewport("desktop")}
                  className={`px-2.5 py-1 text-xs rounded-lg font-serif transition ${
                    openingPreviewViewport === "desktop"
                      ? "bg-amber-500 text-white font-bold"
                      : "text-stone-400 hover:text-white"
                  }`}
                >
                  <Monitor size={13} className="inline mr-1" /> Desktop
                </button>
              </div>

              {/* Replay Opening */}
              <button
                type="button"
                onClick={() => setOpeningPreviewKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-serif font-semibold bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30 transition shadow-xs"
                title="Replay opening sequence from the start"
              >
                <RotateCcw size={13} />
                <span>Replay Opening</span>
              </button>

              {/* Exit Preview */}
              <button
                type="button"
                onClick={() => setIsOpeningPreviewActive(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-serif font-bold bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm"
              >
                Exit Preview ✕
              </button>
            </div>
          </div>

          {/* Modal Preview Canvas */}
          <div
            className={`transition-all duration-300 bg-[#FAF5F0] rounded-2xl sm:rounded-3xl border border-stone-800 overflow-hidden relative shadow-2xl flex flex-col [transform:translateZ(0)] ${
              openingPreviewViewport === "mobile"
                ? "w-full max-w-[400px] h-[85vh] max-h-[820px]"
                : "w-full max-w-5xl h-[85vh]"
            }`}
          >
            <div className="flex-1 w-full h-full overflow-y-auto relative">
              {project.occasionType === "wedding" ? (
                <WeddingRenderer key={openingPreviewKey} project={project} previewMode={false} />
              ) : project.occasionType === "birthday" ? (
                <BirthdayRenderer key={openingPreviewKey} project={project} previewMode={false} />
              ) : project.occasionType === "love" ? (
                <LoveRenderer key={openingPreviewKey} project={project} previewMode={false} viewport={openingPreviewViewport} />
              ) : project.occasionType === "anniversary" ? (
                <AnniversaryRenderer key={openingPreviewKey} project={project} previewMode={false} />
              ) : (
                <ApologyRenderer key={openingPreviewKey} project={project} previewMode={false} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* GUEST CLOUD SAVE / PUBLISH AUTHENTICATION MODAL */}
      {isGuestAuthModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsGuestAuthModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-5 text-center font-sans"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#541D2B]/10 text-[#541D2B] flex items-center justify-center mx-auto">
              <ShieldCheck size={24} />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                {guestAuthIntent === "publish"
                  ? "Sign In to Publish Live"
                  : "Save Your Draft to Cloud"}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Your edits and photos are safely saved on this device. Sign in or create a free ExpertoMemories account now — your gift draft will sync automatically right back into the studio.
              </p>
            </div>
            {project && (
              <div
                data-testid="guest-publish-price-summary"
                className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D9] p-3.5 text-left space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-serif font-semibold text-stone-700">
                    Publishing Total ({project.occasionType || "gift"})
                  </span>
                  <span className="text-sm font-serif font-bold text-[#541D2B] tabular-nums">
                    {formatINR(
                      CENTRAL_PRICING.occasionPrices[
                        (project.occasionType || "love").toLowerCase() as keyof typeof CENTRAL_PRICING.occasionPrices
                      ] ?? CENTRAL_PRICING.basePrice
                    )}{" "}
                    <span className="text-[11px] font-sans font-normal text-stone-600">
                      ({CENTRAL_PRICING.gstNote})
                    </span>
                  </span>
                </div>
                <p className="text-[11px] text-stone-600">
                  {CENTRAL_PRICING.hostingSummary} &bull; Free preview before paying
                </p>
              </div>
            )}
            <div className="space-y-2.5 pt-1">
              <Link
                href={`/customer/login?redirect=${encodeURIComponent(`/editor/guest?action=${guestAuthIntent}`)}`}
                className="w-full py-3.5 px-5 rounded-full font-serif font-bold text-xs sm:text-sm bg-[#541D2B] hover:bg-[#3E131E] text-white shadow-lg flex items-center justify-center gap-2 transition"
              >
                <span>{guestGoogleEnabled ? "Continue with Email / Google" : "Continue with Email"}</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsGuestAuthModalOpen(false)}
                className="w-full py-2.5 rounded-full text-xs font-semibold text-stone-600 hover:bg-stone-100 transition"
              >
                Keep Editing as Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
