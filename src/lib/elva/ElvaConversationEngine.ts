import { ELVA_FLOW_NODES } from "./ElvaConversationFlows";
import {
  ElvaChatMessage,
  ElvaConversationState,
  ElvaEngineContext,
  ElvaPageContextInfo,
  ElvaPricingSnapshot,
  ElvaQuickReply,
} from "./types";

let messageCounter = 0;
function nextMsgId(prefix: string): string {
  messageCounter += 1;
  return `${prefix}-${Date.now()}-${messageCounter}`;
}

export function createInitialConversationState(
  pageContext: ElvaPageContextInfo,
  pricing: ElvaPricingSnapshot
): ElvaConversationState {
  const startNodeId = ELVA_FLOW_NODES[pageContext.initialNodeId]
    ? pageContext.initialNodeId
    : "root";
  const node = ELVA_FLOW_NODES[startNodeId];
  const engineCtx: ElvaEngineContext = {
    pageContext,
    answers: {},
    pricing,
  };
  const msgPayload = node.getMessage(engineCtx);

  return {
    currentNodeId: startNodeId,
    answers: {},
    messages: [
      {
        id: nextMsgId("elva"),
        role: "elva",
        createdAt: Date.now(),
        ...msgPayload,
      },
    ],
    history: [],
  };
}

export function getRepliesForCurrentNode(
  state: ElvaConversationState,
  pageContext: ElvaPageContextInfo,
  pricing: ElvaPricingSnapshot
): ElvaQuickReply[] {
  const node = ELVA_FLOW_NODES[state.currentNodeId] || ELVA_FLOW_NODES.root;
  return node.getReplies({
    pageContext,
    answers: state.answers,
    pricing,
  });
}

export function advanceConversation(
  state: ElvaConversationState,
  reply: ElvaQuickReply,
  pageContext: ElvaPageContextInfo,
  pricing: ElvaPricingSnapshot
): ElvaConversationState {
  if (reply.action === "restart") {
    return createRestartedConversationState(pageContext, pricing);
  }

  if (reply.action === "back") {
    return goBackConversation(state);
  }

  if (!reply.nextNodeId || !ELVA_FLOW_NODES[reply.nextNodeId]) {
    return state;
  }

  const nextAnswers = reply.setAnswer
    ? { ...state.answers, [reply.setAnswer.key]: reply.setAnswer.value }
    : state.answers;

  const userMsg: ElvaChatMessage = {
    id: nextMsgId("user"),
    role: "user",
    text: reply.label,
    createdAt: Date.now(),
  };

  const nextNode = ELVA_FLOW_NODES[reply.nextNodeId];
  const elvaPayload = nextNode.getMessage({
    pageContext,
    answers: nextAnswers,
    pricing,
  });

  const elvaMsg: ElvaChatMessage = {
    id: nextMsgId("elva"),
    role: "elva",
    createdAt: Date.now(),
    ...elvaPayload,
  };

  return {
    currentNodeId: reply.nextNodeId,
    answers: nextAnswers,
    messages: [...state.messages, userMsg, elvaMsg],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        answers: state.answers,
        messagesLength: state.messages.length,
      },
    ],
  };
}

export function goBackConversation(
  state: ElvaConversationState
): ElvaConversationState {
  if (state.history.length === 0) return state;
  const previous = state.history[state.history.length - 1];
  return {
    currentNodeId: previous.nodeId,
    answers: previous.answers,
    messages: state.messages.slice(0, previous.messagesLength),
    history: state.history.slice(0, -1),
  };
}

export function answerFreeTextQuery(
  state: ElvaConversationState,
  rawQuery: string,
  pageContext: ElvaPageContextInfo,
  pricing: ElvaPricingSnapshot
): ElvaConversationState {
  const query = rawQuery.trim();
  if (!query) return state;

  const q = query.toLowerCase();
  let targetNodeId = "help_menu";
  if (/price|cost|rupee|₹|gst|discount|how much/.test(q)) {
    targetNodeId = "help_pricing";
  } else if (/domain|cname|custom link/.test(q)) {
    targetNodeId = "help_domain";
  } else if (/wedding|royal|hindu|punjabi|muslim|christian|destination|rsvp/.test(q)) {
    targetNodeId = "wedding_tradition";
  } else if (/love|book|anniversary|birthday|apology|sorry|gift/.test(q)) {
    targetNodeId = "choose_occasion";
  } else if (/upi|pay|checkout|utr|refund|cancel/.test(q)) {
    targetNodeId = "help_payment";
  } else if (/host|renew|expir|month|year|valid|link/.test(q)) {
    targetNodeId = "help_hosting";
  } else if (/free|preview|demo/.test(q)) {
    targetNodeId = "help_preview";
  } else if (/edit|photo|music|password|customis|customiz/.test(q)) {
    targetNodeId = "help_customise";
  }

  const nextNode = ELVA_FLOW_NODES[targetNodeId] || ELVA_FLOW_NODES.help_menu;
  const userMsg: ElvaChatMessage = {
    id: nextMsgId("user"),
    role: "user",
    text: query,
    createdAt: Date.now(),
  };

  const elvaPayload = nextNode.getMessage({
    pageContext,
    answers: state.answers,
    pricing,
  });

  const elvaMsg: ElvaChatMessage = {
    id: nextMsgId("elva"),
    role: "elva",
    createdAt: Date.now(),
    ...elvaPayload,
  };

  return {
    currentNodeId: nextNode.id,
    answers: state.answers,
    messages: [...state.messages, userMsg, elvaMsg],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        answers: state.answers,
        messagesLength: state.messages.length,
      },
    ],
  };
}

export function createRestartedConversationState(
  pageContext: ElvaPageContextInfo,
  pricing: ElvaPricingSnapshot
): ElvaConversationState {
  // Always return cleanly to the main greeting & choices when explicitly restarted,
  // or keep page-aware start when first opened.
  const node = ELVA_FLOW_NODES.root;
  const msgPayload = node.getMessage({
    pageContext: { ...pageContext, initialNodeId: "root" },
    answers: {},
    pricing,
  });

  return {
    currentNodeId: "root",
    answers: {},
    messages: [
      {
        id: nextMsgId("elva"),
        role: "elva",
        createdAt: Date.now(),
        text:
          "Hello! I'm Elva, your personal gifting companion. ✨\n\nI'm here to help you turn meaningful moments into unforgettable digital experiences.\n\nWhat would you like to create today?",
        ...("links" in msgPayload ? { links: msgPayload.links } : {}),
      },
    ],
    history: [],
  };
}
