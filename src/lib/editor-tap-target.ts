import { WebsiteSectionData } from "@/types/website";

export type EditableFieldHint =
  | "heading"
  | "message"
  | "image"
  | "date"
  | "button"
  | "background"
  | "general";

export interface TapTargetResolution {
  section: WebsiteSectionData | null;
  fieldHint: EditableFieldHint;
  fieldLabel: string;
  highlightElement: HTMLElement | null;
  openProjectTab?: "sections" | "details" | "theme" | "music" | "privacy";
}

function matchSectionFromDomId(
  domId: string,
  sections: WebsiteSectionData[]
): WebsiteSectionData | null {
  const lower = domId.toLowerCase();
  const findEnabled = (predicate: (s: WebsiteSectionData) => boolean) =>
    sections.find((s) => s.enabled !== false && predicate(s)) ||
    sections.find(predicate) ||
    null;

  if (lower.includes("invitation") || lower.includes("opening") || lower.includes("boarding")) {
    return findEnabled((s) => s.type.includes("opening") || s.type.includes("invitation"));
  }
  if (lower.includes("countdown") || lower.includes("counter")) {
    return findEnabled((s) => s.type.includes("countdown") || s.type.includes("counter"));
  }
  if (lower.includes("itinerary") || lower.includes("events") || lower.includes("ceremon")) {
    return findEnabled((s) => s.type.includes("events"));
  }
  if (lower.includes("map") || lower.includes("travel")) {
    return findEnabled((s) => s.type.includes("travel"));
  }
  if (lower.includes("story") || lower.includes("couple")) {
    return findEnabled((s) => s.type.includes("story") || s.type.includes("couple"));
  }
  if (lower.includes("gallery") || lower.includes("scrapbook") || lower.includes("memor")) {
    return findEnabled(
      (s) => s.type.includes("gallery") || s.type.includes("scrapbook") || s.type.includes("memor")
    );
  }
  if (lower.includes("rsvp")) {
    return findEnabled((s) => s.type.includes("rsvp"));
  }
  if (lower.includes("wishes")) {
    return findEnabled((s) => s.type.includes("wishes"));
  }
  return null;
}

export function resolveTapTarget(
  rawTarget: HTMLElement,
  previewRoot: HTMLElement,
  sections: WebsiteSectionData[]
): TapTargetResolution {
  let curr: HTMLElement | null = rawTarget;
  let editableEl: HTMLElement | null = null;
  let fieldHint: EditableFieldHint = "general";
  let fieldLabel = "Section Content";
  let matchedSection: WebsiteSectionData | null = null;

  while (curr && curr !== previewRoot) {
    const tag = curr.tagName.toLowerCase();

    // Identify the most specific semantic editable element once
    if (!editableEl) {
      if (tag === "img") {
        editableEl = curr;
        fieldHint = "image";
        fieldLabel = "Photograph";
      } else if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
        editableEl = curr;
        fieldHint = "heading";
        fieldLabel = "Heading";
      } else if (tag === "p" || tag === "blockquote") {
        const text = (curr.textContent || "").trim();
        if (/\b(days|hours|mins|secs|since|202\d)\b/i.test(text) && text.length < 60) {
          editableEl = curr;
          fieldHint = "date";
          fieldLabel = "Date & Time";
        } else if (text.length > 0) {
          editableEl = curr;
          fieldHint = "message";
          fieldLabel = "Message";
        }
      } else if (tag === "button" || tag === "a" || curr.getAttribute("role") === "button") {
        editableEl = curr;
        fieldHint = "button";
        fieldLabel = "Button & Action";
      } else {
        // Check if user tapped a photo container wrapping an img
        const childImg = curr.querySelector(":scope > img") as HTMLElement | null;
        if (childImg && curr.children.length <= 2) {
          editableEl = childImg;
          fieldHint = "image";
          fieldLabel = "Photograph";
        }
      }
    }

    // Resolve owning section
    if (!matchedSection) {
      const secIdAttr = curr.getAttribute("data-section-id");
      const secTypeAttr = curr.getAttribute("data-section-type");
      const domId = curr.id;

      if (secIdAttr) {
        matchedSection = sections.find((s) => s.id === secIdAttr) || null;
      }
      if (!matchedSection && secTypeAttr) {
        matchedSection =
          sections.find((s) => s.type === secTypeAttr && s.enabled !== false) ||
          sections.find((s) => s.type === secTypeAttr) ||
          null;
      }
      if (!matchedSection && domId) {
        matchedSection = matchSectionFromDomId(domId, sections);
      }
    }

    curr = curr.parentElement;
  }

  // If user tapped outer background outside any specific section, open Theme & Background
  if (!matchedSection && !editableEl) {
    return {
      section: null,
      fieldHint: "background",
      fieldLabel: "Theme & Background",
      highlightElement: null,
      openProjectTab: "theme",
    };
  }

  // Fallback to first enabled section if an editable element was tapped inside an unannotated wrapper (e.g. LoveBook)
  if (!matchedSection) {
    matchedSection = sections.find((s) => s.enabled !== false) || sections[0] || null;
  }

  // If section is countdown/counter and no specific field was matched, hint date
  if (
    matchedSection &&
    fieldHint === "general" &&
    (matchedSection.type.includes("countdown") || matchedSection.type.includes("counter"))
  ) {
    fieldHint = "date";
    fieldLabel = "Date & Time";
  }

  return {
    section: matchedSection,
    fieldHint,
    fieldLabel,
    highlightElement: editableEl,
  };
}

export function focusMatchingControl(container: HTMLElement, fieldHint: EditableFieldHint) {
  if (fieldHint === "general" || fieldHint === "background") return;

  const findLabeledField = (keywords: RegExp): HTMLElement | null => {
    const labels = Array.from(container.querySelectorAll("label"));
    for (const label of labels) {
      const text = (label.textContent || "").trim();
      if (!keywords.test(text)) continue;
      const parent = label.parentElement;
      const control = parent?.querySelector(
        'input:not([type="checkbox"]):not([type="file"]), textarea, button'
      ) as HTMLElement | null;
      if (control) return control;
    }
    return null;
  };

  let target: HTMLElement | null = null;

  if (fieldHint === "heading") {
    target =
      findLabeledField(/headline|heading|title|name|caption/i) ||
      (container.querySelector('input[type="text"]') as HTMLElement | null);
  } else if (fieldHint === "message") {
    target =
      (container.querySelector("textarea") as HTMLElement | null) ||
      findLabeledField(/message|letter|subtext|subtitle|story|note|description/i);
  } else if (fieldHint === "date") {
    target =
      (container.querySelector('input[type="date"], input[type="datetime-local"]') as HTMLElement | null) ||
      findLabeledField(/date|since|time|anniversary|birthday/i);
  } else if (fieldHint === "button") {
    target = findLabeledField(/button|cta|action|label|accept|decline/i);
  } else if (fieldHint === "image") {
    target =
      findLabeledField(/photo|image|cover|picture|avatar/i) ||
      (container.querySelector('input[type="file"]')?.parentElement as HTMLElement | null);
  }

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (
      (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "file") ||
      target.tagName === "TEXTAREA"
    ) {
      try {
        target.focus({ preventScroll: true });
      } catch {
        target.focus();
      }
    }
  }
}
