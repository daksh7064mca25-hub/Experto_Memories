export type ElvaPageContextId =
  | "home"
  | "gifts"
  | "gifts_detail"
  | "birthdays"
  | "weddings"
  | "editor"
  | "checkout"
  | "dashboard"
  | "create"
  | "orders"
  | "faq"
  | "login"
  | "policy"
  | "hidden";

export type ElvaActionType = "reply" | "navigate" | "restart" | "back";

export interface ElvaQuickReply {
  id: string;
  label: string;
  action: ElvaActionType;
  nextNodeId?: string;
  href?: string;
  setAnswer?: {
    key: string;
    value: string;
  };
  variant?: "default" | "primary" | "subtle";
}

export interface ElvaPricingProductSnapshot {
  id?: string;
  slug: string;
  occasionType: string;
  price: number;
  originalPrice?: number;
  isActive?: boolean;
}

export interface ElvaPricingSnapshot {
  status: "idle" | "loading" | "loaded" | "error";
  currency: string;
  basePrice?: number;
  customDomainPrice?: number;
  hostingDurationMonths?: number;
  renewalPolicy?: string;
  cnameTarget?: string;
  paymentMethodsAllowed?: "both" | "upi_only" | "razorpay_only";
  occasionPrices: Record<string, number>;
  products: ElvaPricingProductSnapshot[];
}

export interface ElvaRecommendation {
  templateId: string;
  title: string;
  occasionLabel: string;
  reason: string;
  highlights: string[];
  demoUrl: string;
  createUrl: string;
  occasionKey: string;
  productSlug?: string;
}

export interface ElvaPageContextInfo {
  id: ElvaPageContextId;
  pathname: string;
  shouldShow: boolean;
  isEditorRoute: boolean;
  contextBadge: string;
  contextGreeting: string;
  introBubbleText: string;
  initialNodeId: string;
}

export interface ElvaChatMessage {
  id: string;
  role: "elva" | "user";
  text: string;
  createdAt: number;
  recommendation?: ElvaRecommendation;
  secondaryRecommendations?: ElvaRecommendation[];
  priceOccasionKey?: string;
  includeCustomDomainPrice?: boolean;
  links?: Array<{
    label: string;
    href: string;
  }>;
}

export interface ElvaEngineContext {
  pageContext: ElvaPageContextInfo;
  answers: Record<string, string>;
  pricing: ElvaPricingSnapshot;
}

export interface ElvaFlowNode {
  id: string;
  getMessage: (
    ctx: ElvaEngineContext
  ) => Omit<ElvaChatMessage, "id" | "role" | "createdAt">;
  getReplies: (ctx: ElvaEngineContext) => ElvaQuickReply[];
}

export interface ElvaHistoryEntry {
  nodeId: string;
  answers: Record<string, string>;
  messagesLength: number;
}

export interface ElvaConversationState {
  currentNodeId: string;
  answers: Record<string, string>;
  messages: ElvaChatMessage[];
  history: ElvaHistoryEntry[];
}
