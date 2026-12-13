import { ElvaPageContextInfo } from "./types";

/**
 * Determines whether Elva should appear on a given pathname and computes
 * context-aware greetings and starting guidance without altering existing workflows.
 */
export function getElvaPageContext(pathname: string | null | undefined): ElvaPageContextInfo {
  const path = (pathname || "/").split("?")[0];

  // Omit Elva on recipient gift views, live interactive demos (which carry their own Customize CTA),
  // and internal Studio/Admin management consoles.
  const shouldHide =
    path.startsWith("/gift/") ||
    path === "/gift" ||
    path.startsWith("/demo/") ||
    path === "/demo" ||
    path.startsWith("/studio") ||
    path.startsWith("/admin");

  if (shouldHide) {
    return {
      id: "hidden",
      pathname: path,
      shouldShow: false,
      isEditorRoute: false,
      contextBadge: "ExpertoMemories",
      contextGreeting: "",
      introBubbleText: "",
      initialNodeId: "root",
    };
  }

  if (path.startsWith("/editor/")) {
    return {
      id: "editor",
      pathname: path,
      shouldShow: true,
      isEditorRoute: true,
      contextBadge: "Studio Companion",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nNeed help personalising your gift? I can guide you through editing sections, adding music or photos, previewing your opening animation, or publishing live.",
      introBubbleText: "Need help personalising your gift? I can guide you ✨",
      initialNodeId: "context_editor",
    };
  }

  if (path === "/checkout" || path.startsWith("/checkout/")) {
    return {
      id: "checkout",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Publishing & Pricing",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nHave questions about publishing, hosting, payment, or custom domains? I'm here to help with clear details.",
      introBubbleText: "Questions on hosting, UPI payment or domains? Ask Elva ✨",
      initialNodeId: "context_checkout",
    };
  }

  if (path === "/birthdays" || path.startsWith("/birthdays/")) {
    return {
      id: "birthdays",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Birthday Studio",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nLet's create a birthday surprise they'll remember! Who are we celebrating today?",
      introBubbleText: "Let's create a birthday surprise they'll remember ✨",
      initialNodeId: "context_birthdays",
    };
  }

  if (path === "/weddings" || path.startsWith("/weddings/")) {
    return {
      id: "weddings",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Wedding Atelier",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nPlanning a special invitation? Let me help you explore our wedding experiences, animated openings, and guest RSVP features.",
      introBubbleText: "Planning a special invitation? Let me guide you ✨",
      initialNodeId: "context_weddings",
    };
  }

  if (path === "/gifts") {
    return {
      id: "gifts",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Love & Relationships",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nLet's create something that expresses what words sometimes cannot. Which heartfelt experience would you like to explore?",
      introBubbleText: "Explore Love, Anniversary & Apology gifts with Elva ✨",
      initialNodeId: "context_gifts",
    };
  }

  if (path.startsWith("/gifts/")) {
    return {
      id: "gifts_detail",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Gift Inspiration",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nYou're viewing one of our signature digital experiences. Would you like to know how personalisation, previewing, or publishing works?",
      introBubbleText: "Curious how personalisation & previewing work? ✨",
      initialNodeId: "context_gifts_detail",
    };
  }

  if (path === "/dashboard/create") {
    return {
      id: "create",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Gift Creation Studio",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nStarting a new gift is completely free to customise and preview. Want help picking the right occasion or theme?",
      introBubbleText: "Need help choosing the right occasion or theme? ✨",
      initialNodeId: "root",
    };
  }

  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    return {
      id: "dashboard",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Your Gifting Studio",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nLooking for a saved draft or published experience? I can help you find the right section or start something new.",
      introBubbleText: "Looking for a saved draft or published link? Ask Elva ✨",
      initialNodeId: "context_dashboard",
    };
  }

  if (path.startsWith("/order/")) {
    return {
      id: "orders",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Order & Delivery",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nHave a question about order status, UPI verification, or sharing your live gift link?",
      introBubbleText: "Need help with your order or live gift link? ✨",
      initialNodeId: "context_checkout",
    };
  }

  if (path === "/faq") {
    return {
      id: "faq",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Concierge Help",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nHave a quick question about creating, pricing, hosting, or sharing? Choose a topic below or start exploring an occasion.",
      introBubbleText: "Need quick answers on pricing or publishing? Ask Elva ✨",
      initialNodeId: "help_menu",
    };
  }

  if (path === "/customer/login") {
    return {
      id: "login",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Account Concierge",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nSign in or create a free ExpertoMemories account to save drafts, personalise gifts, and manage your published experiences.",
      introBubbleText: "New here? Creating an account & previewing is free ✨",
      initialNodeId: "root",
    };
  }

  if (path === "/privacy" || path === "/terms" || path === "/refund") {
    return {
      id: "policy",
      pathname: path,
      shouldShow: true,
      isEditorRoute: false,
      contextBadge: "Policies & Trust",
      contextGreeting:
        "Hello! I'm Elva, your personal gifting companion. ✨\n\nI can answer questions about privacy, password protection, hosting, or help you pick a gift experience.",
      introBubbleText: "Questions on privacy or hosting? I'm here to help ✨",
      initialNodeId: "root",
    };
  }

  // Homepage ("/") and any other public route
  return {
    id: "home",
    pathname: path,
    shouldShow: true,
    isEditorRoute: false,
    contextBadge: "Gifting Concierge",
    contextGreeting:
      "Hello! I'm Elva, your personal gifting companion. ✨\n\nI'm here to help you turn meaningful moments into unforgettable digital experiences.\n\nWhat would you like to create today?",
    introBubbleText: "Looking for a meaningful surprise? Let Elva help ✨",
    initialNodeId: "root",
  };
}
