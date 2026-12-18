import { WebsiteProjectData, ThemeId } from "@/types/website";
import { createDefaultProject } from "@/config/default-template";
import { createDefaultAnniversaryProject } from "@/config/anniversary-template";
import {
  createDefaultBirthdayProject,
  createRelationshipBirthdayProject,
} from "@/config/birthday-template";
import { createDefaultLoveProject } from "@/config/love-template";
import { createDefaultWeddingProject, normalizeWeddingCollection } from "@/config/wedding-template";

export const GUEST_DRAFT_STORAGE_KEY = "em_guest_draft_v1";

export interface GuestDraftInput {
  title: string;
  occasionType: "apology" | "anniversary" | "birthday" | "love" | "wedding";
  recipientName: string;
  senderName: string;
  partner1Name?: string;
  partner2Name?: string;
  anniversaryDate?: string;
  birthdayDate?: string;
  recipientType?: string;
  subcategoryId?: string;
  theme: ThemeId | string;
}

export function buildGuestDraftProject(input: GuestDraftInput): WebsiteProjectData {
  const randomCode = Math.random().toString(36).slice(2, 7);
  const cleanRecipient = input.recipientName.trim() || "My Love";
  const cleanSender = input.senderName.trim() || "Forever Yours";
  const slugBase = cleanRecipient
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18) || "gift";
  const guestSlug = `${slugBase}-${randomCode}`;

  let baseProject: WebsiteProjectData;

  if (input.occasionType === "anniversary") {
    baseProject = createDefaultAnniversaryProject(
      guestSlug,
      input.partner1Name || cleanRecipient,
      input.partner2Name || cleanSender
    );
  } else if (input.occasionType === "birthday") {
    baseProject = input.recipientType
      ? createRelationshipBirthdayProject(
          guestSlug,
          cleanRecipient,
          cleanSender,
          input.recipientType
        )
      : createDefaultBirthdayProject(guestSlug, cleanRecipient, cleanSender);
    if (input.birthdayDate) {
      baseProject.birthdayDate = input.birthdayDate;
    }
  } else if (input.occasionType === "love") {
    baseProject = createDefaultLoveProject(
      guestSlug,
      input.partner1Name || cleanRecipient,
      input.partner2Name || cleanSender
    );
  } else if (input.occasionType === "wedding") {
    const col = normalizeWeddingCollection(input.subcategoryId) || "royal-indian";
    baseProject = createDefaultWeddingProject(
      guestSlug,
      input.partner1Name || cleanRecipient,
      input.partner2Name || cleanSender,
      col
    );
  } else {
    baseProject = createDefaultProject(guestSlug, cleanRecipient, cleanSender);
  }

  return {
    ...baseProject,
    _id: "guest",
    slug: guestSlug,
    title: input.title.trim() || baseProject.title,
    occasionType: input.occasionType,
    subcategoryId: input.subcategoryId || baseProject.subcategoryId,
    theme: (input.theme as ThemeId) || baseProject.theme,
    recipientName: cleanRecipient,
    senderName: cleanSender,
    partner1Name: input.partner1Name || cleanRecipient,
    partner2Name: input.partner2Name || cleanSender,
    anniversaryDate: input.anniversaryDate || baseProject.anniversaryDate,
    birthdayDate: input.birthdayDate || baseProject.birthdayDate,
    status: "draft",
    paymentStatus: "unpaid",
    updatedAt: new Date().toISOString(),
  };
}

export function saveGuestDraft(project: WebsiteProjectData): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(
      GUEST_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...project,
        _id: "guest",
        updatedAt: new Date().toISOString(),
      })
    );
    return true;
  } catch (err) {
    console.warn("Unable to persist guest draft to localStorage:", err);
    return false;
  }
}

export function loadGuestDraft(): WebsiteProjectData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(GUEST_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.sections)) {
      return parsed as WebsiteProjectData;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearGuestDraft(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(GUEST_DRAFT_STORAGE_KEY);
  } catch {}
}
