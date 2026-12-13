import { GIFT_PRESENTATION_MAP } from "@/config/gift-presentation";
import {
  ElvaEngineContext,
  ElvaFlowNode,
  ElvaQuickReply,
  ElvaRecommendation,
} from "./types";

const MAIN_MENU_REPLIES: ElvaQuickReply[] = [
  { id: "m-bday", label: "Birthday Surprise", action: "reply", nextNodeId: "bday_who" },
  { id: "m-love", label: "Love & Romance", action: "reply", nextNodeId: "love_who" },
  { id: "m-anniv", label: "Anniversary Gift", action: "reply", nextNodeId: "anniv_milestone" },
  { id: "m-apology", label: "Apology Gift", action: "reply", nextNodeId: "apology_tone" },
  { id: "m-wedding", label: "Wedding Invitation", action: "reply", nextNodeId: "wedding_tradition" },
  { id: "m-choose", label: "Help Me Choose", action: "reply", nextNodeId: "choose_occasion", variant: "primary" },
  { id: "m-help", label: "Website & Publishing Help", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
];

function buildRecommendationFromPresentation(
  templateId: string,
  title: string,
  reason: string,
  occasionKey: string,
  productSlug?: string
): ElvaRecommendation {
  const meta = GIFT_PRESENTATION_MAP[templateId];
  return {
    templateId,
    title,
    occasionLabel: meta?.occasionLabel || "DIGITAL EXPERIENCE",
    reason,
    highlights: (meta?.interactiveHighlights || []).slice(0, 3),
    demoUrl: meta?.demoUrl || "/gifts",
    createUrl: meta?.createUrl || `/dashboard/create?occasion=${occasionKey}`,
    occasionKey,
    productSlug,
  };
}

function formatCurrency(amount: number, currency = "INR"): string {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return `${currency} ${amount.toLocaleString("en-IN")}`;
}

function getLiveOccasionPriceText(ctx: ElvaEngineContext, occasionKey: string): string {
  const { pricing } = ctx;
  if (pricing.status === "loading" || pricing.status === "idle") {
    return "Live pricing is loading from our catalogue configuration.";
  }
  if (pricing.status !== "loaded") {
    return "I cannot confirm the live price right now — please check the experience card or Publishing & Pricing modal before paying.";
  }
  const matchedProduct = pricing.products?.find(
    (p) =>
      p.occasionType?.toLowerCase() === occasionKey.toLowerCase() ||
      p.slug?.toLowerCase() === occasionKey.toLowerCase()
  );
  const price = matchedProduct?.price ?? pricing.occasionPrices?.[occasionKey.toLowerCase()];
  if (typeof price !== "number" || price <= 0) {
    return "Please view the Publishing & Pricing modal in your studio editor to confirm the current one-time publishing fee.";
  }
  const months = pricing.hostingDurationMonths || 12;
  return `Current one-time publishing fee: ${formatCurrency(price, pricing.currency)} (includes ${months} months of cloud hosting — free to create, edit & preview).`;
}

export const ELVA_FLOW_NODES: Record<string, ElvaFlowNode> = {
  // ---------------------------------------------------------------------------
  // 1. ROOT & CONTEXT-AWARE ENTRY NODES
  // ---------------------------------------------------------------------------
  root: {
    id: "root",
    getMessage: (ctx) => ({
      text:
        ctx.pageContext.id === "home"
          ? ctx.pageContext.contextGreeting
          : "Hello! I'm Elva, your personal gifting companion. ✨\n\nI'm here to help you turn meaningful moments into unforgettable digital experiences.\n\nWhat would you like to create today?",
    }),
    getReplies: () => MAIN_MENU_REPLIES,
  },

  context_birthdays: {
    id: "context_birthdays",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cb-guided", label: "Help Me Pick a Birthday Template", action: "reply", nextNodeId: "bday_who", variant: "primary" },
      { id: "cb-create", label: "Create Birthday Website", action: "navigate", href: "/dashboard/create?occasion=birthday" },
      { id: "cb-price", label: "Birthday Pricing & What's Included", action: "reply", nextNodeId: "help_pricing" },
      { id: "cb-all", label: "Explore Other Occasions", action: "reply", nextNodeId: "root", variant: "subtle" },
    ],
  },

  context_weddings: {
    id: "context_weddings",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cw-guided", label: "Find My Wedding Collection", action: "reply", nextNodeId: "wedding_tradition", variant: "primary" },
      { id: "cw-create", label: "Start Designing Wedding Invite", action: "navigate", href: "/dashboard/create?occasion=wedding" },
      { id: "cw-rsvp", label: "How RSVP, Maps & Opening Work", action: "reply", nextNodeId: "wedding_features" },
      { id: "cw-all", label: "Explore Other Occasions", action: "reply", nextNodeId: "root", variant: "subtle" },
    ],
  },

  context_gifts: {
    id: "context_gifts",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cg-love", label: "Love & Romance", action: "reply", nextNodeId: "love_who" },
      { id: "cg-anniv", label: "Anniversary Milestone", action: "reply", nextNodeId: "anniv_milestone" },
      { id: "cg-apology", label: "Sincere Apology Gift", action: "reply", nextNodeId: "apology_tone" },
      { id: "cg-choose", label: "Help Me Choose", action: "reply", nextNodeId: "choose_occasion", variant: "primary" },
      { id: "cg-help", label: "Website & Publishing Help", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  context_gifts_detail: {
    id: "context_gifts_detail",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cgd-create", label: "How Personalisation Works", action: "reply", nextNodeId: "help_customise" },
      { id: "cgd-preview", label: "Is Editing & Previewing Free?", action: "reply", nextNodeId: "help_preview" },
      { id: "cgd-publish", label: "Hosting, Payment & Publishing", action: "reply", nextNodeId: "help_publish" },
      { id: "cgd-choose", label: "Compare Other Gifts", action: "reply", nextNodeId: "choose_occasion", variant: "primary" },
    ],
  },

  context_editor: {
    id: "context_editor",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "ce-custom", label: "Editing Text, Photos & Music", action: "reply", nextNodeId: "help_customise" },
      { id: "ce-draft", label: "How Autosave & Drafts Work", action: "reply", nextNodeId: "help_draft" },
      { id: "ce-preview", label: "How to Preview Full Opening", action: "reply", nextNodeId: "help_preview" },
      { id: "ce-pub", label: "How Publishing & Password Work", action: "reply", nextNodeId: "help_publish" },
      { id: "ce-host", label: "Hosting & Custom Domain Info", action: "reply", nextNodeId: "help_hosting" },
    ],
  },

  context_checkout: {
    id: "context_checkout",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cc-pay", label: "How UPI Payment & Verification Work", action: "reply", nextNodeId: "help_payment", variant: "primary" },
      { id: "cc-host", label: "What Does Hosting Include?", action: "reply", nextNodeId: "help_hosting" },
      { id: "cc-domain", label: "About Custom Domain Add-on", action: "reply", nextNodeId: "help_domain" },
      { id: "cc-orders", label: "Where to Find Orders & Live Links", action: "reply", nextNodeId: "help_orders" },
      { id: "cc-prices", label: "Check Live Catalogue Pricing", action: "reply", nextNodeId: "help_pricing" },
    ],
  },

  context_dashboard: {
    id: "context_dashboard",
    getMessage: (ctx) => ({
      text: ctx.pageContext.contextGreeting,
    }),
    getReplies: () => [
      { id: "cd-orders", label: "Saved Drafts, Orders & Live Links", action: "reply", nextNodeId: "help_orders", variant: "primary" },
      { id: "cd-new", label: "Create a New Gift Website", action: "navigate", href: "/dashboard/create" },
      { id: "cd-pub", label: "How Publishing Works", action: "reply", nextNodeId: "help_publish" },
      { id: "cd-choose", label: "Help Me Choose a Template", action: "reply", nextNodeId: "choose_occasion" },
      { id: "cd-help", label: "All Website & Publishing Help", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. BIRTHDAY GUIDED DISCOVERY
  // ---------------------------------------------------------------------------
  bday_who: {
    id: "bday_who",
    getMessage: () => ({
      text: "How wonderful — a Birthday Surprise! 🎂\n\nFirst, who are we celebrating?",
    }),
    getReplies: () => [
      { id: "bw-partner", label: "Partner / Spouse", action: "reply", nextNodeId: "bday_style", setAnswer: { key: "bdayRecipient", value: "partner" } },
      { id: "bw-mother", label: "My Mother", action: "reply", nextNodeId: "bday_style", setAnswer: { key: "bdayRecipient", value: "mother" } },
      { id: "bw-father", label: "My Father", action: "reply", nextNodeId: "bday_style", setAnswer: { key: "bdayRecipient", value: "father" } },
      { id: "bw-friend", label: "Best Friend", action: "reply", nextNodeId: "bday_style", setAnswer: { key: "bdayRecipient", value: "best-friend" } },
      { id: "bw-milestone", label: "Family / Milestone Birthday", action: "reply", nextNodeId: "bday_style", setAnswer: { key: "bdayRecipient", value: "general" } },
    ],
  },

  bday_style: {
    id: "bday_style",
    getMessage: () => ({
      text: "What kind of birthday experience are you imagining for them?",
    }),
    getReplies: () => [
      { id: "bs-cake", label: "Interactive Cake, Candles & Scratch Card", action: "reply", nextNodeId: "bday_mood", setAnswer: { key: "bdayExperience", value: "interactive" } },
      { id: "bs-scrapbook", label: "Nostalgic Scrapbook & Personal Letters", action: "reply", nextNodeId: "bday_mood", setAnswer: { key: "bdayExperience", value: "scrapbook" } },
      { id: "bs-balloons", label: "Joyful Wish Balloons & Inside Memories", action: "reply", nextNodeId: "bday_mood", setAnswer: { key: "bdayExperience", value: "playful" } },
    ],
  },

  bday_mood: {
    id: "bday_mood",
    getMessage: () => ({
      text: "Would you prefer the overall tone to feel emotional, playful, elegant, or deeply interactive?",
    }),
    getReplies: () => [
      { id: "bm-emotional", label: "Emotional & Heartfelt", action: "reply", nextNodeId: "bday_recommend", setAnswer: { key: "bdayMood", value: "emotional" } },
      { id: "bm-playful", label: "Playful & Celebratory", action: "reply", nextNodeId: "bday_recommend", setAnswer: { key: "bdayMood", value: "playful" } },
      { id: "bm-elegant", label: "Elegant & Warm", action: "reply", nextNodeId: "bday_recommend", setAnswer: { key: "bdayMood", value: "elegant" } },
      { id: "bm-interactive", label: "Interactive Surprise-Packed", action: "reply", nextNodeId: "bday_recommend", setAnswer: { key: "bdayMood", value: "interactive" } },
    ],
  },

  bday_recommend: {
    id: "bday_recommend",
    getMessage: (ctx) => {
      const recType = ctx.answers.bdayRecipient || "general";
      let templateId = "template-birthday-wonderland";
      let title = "The Birthday Wonderland";
      let reason =
        "It pairs an interactive 3D birthday cake, tap-to-blow candles, floating wish balloons, and a gold scratch-to-reveal surprise card with your photos and music.";

      if (recType === "mother") {
        templateId = "template-birthday-mother";
        title = "A Mother's Golden Heart";
        reason =
          "Crafted specially to honour Mom with nostalgic childhood polaroids, maternal gratitude flip cards, a tap-to-blow cake, and family blessings.";
      } else if (recType === "father") {
        templateId = "template-birthday-father";
        title = "Guiding Light & Pillar of Strength";
        reason =
          "A dignified, warm tribute designed for Dad — featuring a family adventure timeline, wisdom quote cards, polaroid wall, and celebratory cake.";
      } else if (recType === "best-friend") {
        templateId = "template-birthday-best-friend";
        title = "Partners in Crime & Forever Friends";
        reason =
          "Built for your closest friend with playful energy, inside-joke memories, mystery scratch surprises, and celebratory confetti.";
      }

      const rec = buildRecommendationFromPresentation(
        templateId,
        title,
        reason,
        "birthday",
        "birthday"
      );

      return {
        text: `I have the ideal birthday experience for you!\n\n${getLiveOccasionPriceText(ctx, "birthday")}`,
        recommendation: rec,
        priceOccasionKey: "birthday",
      };
    },
    getReplies: (ctx) => {
      const recType = ctx.answers.bdayRecipient || "general";
      const demoUrl =
        recType === "mother"
          ? "/demo/birthday?for=mother"
          : recType === "father"
          ? "/demo/birthday?for=father"
          : recType === "best-friend"
          ? "/demo/birthday?for=best-friend"
          : "/demo/birthday";
      const createUrl =
        recType === "general" || recType === "partner"
          ? "/dashboard/create?occasion=birthday"
          : `/dashboard/create?occasion=birthday&relationship=${recType === "best-friend" ? "best_friend" : recType}`;

      return [
        { id: "br-create", label: "Customise This Birthday Gift", action: "navigate", href: createUrl, variant: "primary" },
        { id: "br-demo", label: "Open Live Sample Demo", action: "navigate", href: demoUrl },
        { id: "br-browse", label: "View All Birthday Experiences", action: "navigate", href: "/birthdays" },
        { id: "br-restart", label: "Explore Another Occasion", action: "restart", variant: "subtle" },
      ];
    },
  },

  // ---------------------------------------------------------------------------
  // 3. LOVE & ROMANCE GUIDED DISCOVERY
  // ---------------------------------------------------------------------------
  love_who: {
    id: "love_who",
    getMessage: () => ({
      text: "Love & Romance is one of our most intimate experiences. ❤️\n\nWho are you creating this romantic surprise for?",
    }),
    getReplies: () => [
      { id: "lw-partner", label: "Boyfriend / Girlfriend", action: "reply", nextNodeId: "love_mood", setAnswer: { key: "loveWho", value: "dating" } },
      { id: "lw-spouse", label: "Fiancé / Husband / Wife", action: "reply", nextNodeId: "love_mood", setAnswer: { key: "loveWho", value: "spouse" } },
      { id: "lw-ldr", label: "Long-Distance Love", action: "reply", nextNodeId: "love_mood", setAnswer: { key: "loveWho", value: "ldr" } },
    ],
  },

  love_mood: {
    id: "love_mood",
    getMessage: () => ({
      text: "Which atmosphere feels closest to your relationship story?",
    }),
    getReplies: () => [
      { id: "lm-velvet", label: "Deep Velvet & Gold Letters", action: "reply", nextNodeId: "love_recommend", setAnswer: { key: "loveMood", value: "burgundy-velvet" } },
      { id: "lm-starlight", label: "Starlit Night & Secret Questions", action: "reply", nextNodeId: "love_recommend", setAnswer: { key: "loveMood", value: "midnight-starlight" } },
      { id: "lm-blush", label: "Warm Rose Blush & Memories", action: "reply", nextNodeId: "love_recommend", setAnswer: { key: "loveMood", value: "rose-blush" } },
    ],
  },

  love_recommend: {
    id: "love_recommend",
    getMessage: (ctx) => {
      const rec = buildRecommendationFromPresentation(
        "template-love-secret-world",
        "The Secret World of Us",
        "An intimate multi-chapter experience with an animated wax-sealed opening, heartbeat questions, expandable 'Reasons Why I Love You' cards, a starlit memory constellation, and a playable love puzzle.",
        "love",
        "love"
      );

      return {
        text: `Here is our signature romantic world crafted for your story:\n\n${getLiveOccasionPriceText(ctx, "love")}`,
        recommendation: rec,
        priceOccasionKey: "love",
      };
    },
    getReplies: () => [
      { id: "lr-create", label: "Create Love & Romance Gift", action: "navigate", href: "/dashboard/create?occasion=love", variant: "primary" },
      { id: "lr-demo", label: "Experience Live Demo", action: "navigate", href: "/demo/love" },
      { id: "lr-catalog", label: "Browse All Relationship Gifts", action: "navigate", href: "/gifts" },
      { id: "lr-restart", label: "Start Over", action: "restart", variant: "subtle" },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. ANNIVERSARY GUIDED DISCOVERY
  // ---------------------------------------------------------------------------
  anniv_milestone: {
    id: "anniv_milestone",
    getMessage: () => ({
      text: "Happy Anniversary in advance! ✨\n\nWhat kind of milestone are you celebrating together?",
    }),
    getReplies: () => [
      { id: "am-dating", label: "Dating Anniversary", action: "reply", nextNodeId: "anniv_experience", setAnswer: { key: "annivType", value: "dating" } },
      { id: "am-first", label: "First Wedding Anniversary", action: "reply", nextNodeId: "anniv_experience", setAnswer: { key: "annivType", value: "first-wedding" } },
      { id: "am-years", label: "Many Years Together", action: "reply", nextNodeId: "anniv_experience", setAnswer: { key: "annivType", value: "milestone" } },
    ],
  },

  anniv_experience: {
    id: "anniv_experience",
    getMessage: () => ({
      text: "Which keepsake touches would mean the most to your partner?",
    }),
    getReplies: () => [
      { id: "ae-timeline", label: "Our Time Counter & Milestone Timeline", action: "reply", nextNodeId: "anniv_recommend" },
      { id: "ae-photos", label: "Then vs Now Slider & Polaroid Gallery", action: "reply", nextNodeId: "anniv_recommend" },
      { id: "ae-interactive", label: "Promise Cards, Scratch & Vinyl Music", action: "reply", nextNodeId: "anniv_recommend" },
    ],
  },

  anniv_recommend: {
    id: "anniv_recommend",
    getMessage: (ctx) => {
      const rec = buildRecommendationFromPresentation(
        "template-anniversary-forever",
        "Our Forever Story",
        "Includes a live dynamic relationship countdown, milestone chapter timeline, interactive 'Then vs Now' photo comparison slider, promise cards, scratch surprise, spin wheel, and romantic vinyl soundtrack.",
        "anniversary",
        "anniversary"
      );

      return {
        text: `You'll love building this together:\n\n${getLiveOccasionPriceText(ctx, "anniversary")}`,
        recommendation: rec,
        priceOccasionKey: "anniversary",
      };
    },
    getReplies: () => [
      { id: "ar-create", label: "Create Anniversary Gift", action: "navigate", href: "/dashboard/create?occasion=anniversary", variant: "primary" },
      { id: "ar-demo", label: "Preview Live Anniversary Demo", action: "navigate", href: "/demo/anniversary" },
      { id: "ar-catalog", label: "Explore Relationship Gifts", action: "navigate", href: "/gifts" },
      { id: "ar-restart", label: "Start Over", action: "restart", variant: "subtle" },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. APOLOGY GUIDED DISCOVERY
  // ---------------------------------------------------------------------------
  apology_tone: {
    id: "apology_tone",
    getMessage: () => ({
      text: "Saying sorry thoughtfully takes care and sincerity. 💌\n\nWhat approach feels most right for the situation?",
    }),
    getReplies: () => [
      { id: "at-gentle", label: "Quiet, Earnest & Reflective", action: "reply", nextNodeId: "apology_experience" },
      { id: "at-warm", label: "Warm Memories & Promises", action: "reply", nextNodeId: "apology_experience" },
      { id: "at-sweet", label: "Soft & Affectionate Peace Offering", action: "reply", nextNodeId: "apology_experience" },
    ],
  },

  apology_experience: {
    id: "apology_experience",
    getMessage: () => ({
      text: "Would you like your gift to include a handwritten-style letter, promise cards, and redeemable care gestures?",
    }),
    getReplies: () => [
      { id: "axe-yes", label: "Yes — Letter, Promises & Coupons", action: "reply", nextNodeId: "apology_recommend" },
      { id: "axe-all", label: "Show Me the Apology Experience", action: "reply", nextNodeId: "apology_recommend" },
    ],
  },

  apology_recommend: {
    id: "apology_recommend",
    getMessage: (ctx) => {
      const rec = buildRecommendationFromPresentation(
        "template-apology-letter",
        "A Little Sorry, A Lot of Love",
        "Designed with genuine emotional sensitivity — opens with a wax-sealed teaser, followed by your honest letter, polaroid memories, promise cards, redeemable apology coupons, and a respectful boundary-honouring ending.",
        "apology",
        "apology"
      );

      return {
        text: `Here is our dedicated reconciliation experience:\n\n${getLiveOccasionPriceText(ctx, "apology")}`,
        recommendation: rec,
        priceOccasionKey: "apology",
      };
    },
    getReplies: () => [
      { id: "apr-create", label: "Create Apology Website", action: "navigate", href: "/dashboard/create?occasion=apology", variant: "primary" },
      { id: "apr-demo", label: "View Live Sample Demo", action: "navigate", href: "/demo/apology" },
      { id: "apr-restart", label: "Start Over", action: "restart", variant: "subtle" },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. WEDDING INVITATION GUIDED DISCOVERY
  // ---------------------------------------------------------------------------
  wedding_tradition: {
    id: "wedding_tradition",
    getMessage: () => ({
      text: "Congratulations on your upcoming wedding! 💍\n\nWhich cultural tradition or celebration aesthetic fits your invitation best?",
    }),
    getReplies: () => [
      { id: "wt-royal", label: "Royal Indian Palace (The Rajwada)", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "royal-indian" } },
      { id: "wt-hindu", label: "Traditional Hindu (Sacred Vivah)", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "traditional-hindu" } },
      { id: "wt-punjabi", label: "Vibrant Punjabi (Shahi Celebration)", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "punjabi" } },
      { id: "wt-muslim", label: "Muslim Nikah (Noor-e-Nikah)", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "muslim" } },
      { id: "wt-christian", label: "Christian Cathedral Romance", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "christian" } },
      { id: "wt-dest", label: "Destination Wedding (Flight Journey)", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "luxury-destination" } },
      { id: "wt-luxury", label: "Luxury Haute Couture Atelier", action: "reply", nextNodeId: "wedding_recommend", setAnswer: { key: "weddingCol", value: "luxury-wedding" } },
    ],
  },

  wedding_features: {
    id: "wedding_features",
    getMessage: (ctx) => ({
      text: `Every ExpertoMemories wedding invitation includes:\n• A signature animated opening ceremony tailored to the collection\n• Multi-event itinerary (e.g., Mehendi, Sangeet, Ceremony, Reception)\n• Direct Google Maps venue links\n• Guest RSVP attendance tracking inside your dashboard\n• WhatsApp sharing & optional custom domain support\n\n${getLiveOccasionPriceText(ctx, "wedding")}`,
    }),
    getReplies: () => [
      { id: "wf-pick", label: "Choose a Wedding Collection", action: "reply", nextNodeId: "wedding_tradition", variant: "primary" },
      { id: "wf-page", label: "Browse All Wedding Collections", action: "navigate", href: "/weddings" },
      { id: "wf-create", label: "Create Wedding Invitation", action: "navigate", href: "/dashboard/create?occasion=wedding" },
    ],
  },

  wedding_recommend: {
    id: "wedding_recommend",
    getMessage: (ctx) => {
      const col = ctx.answers.weddingCol || "royal-indian";
      const collectionMap: Record<
        string,
        { title: string; templateId: string; demoUrl: string; reason: string; highlights: string[] }
      > = {
        "royal-indian": {
          title: "The Rajwada — Royal Indian Wedding",
          templateId: "template-wedding-royal-indian",
          demoUrl: "/demo/wedding/royal",
          reason:
            "Palatial crimson-and-gold design featuring animated 3D jharokha doors, multi-day royal events, couple story, and instant guest RSVP.",
          highlights: [
            "Animated royal palace jharokha door reveal",
            "Multi-event royal agenda with Google Maps",
            "Guest RSVP tracking & WhatsApp sharing",
          ],
        },
        "traditional-hindu": {
          title: "The Sacred Vivah — Traditional Hindu",
          templateId: "template-wedding-traditional-hindu",
          demoUrl: "/demo/wedding/hindu",
          reason:
            "Honours Vedic ceremonies and mandap elegance with a temple gate opening, auspicious ceremony schedule, and family blessings.",
          highlights: [
            "3D temple & sacred kalash opening experience",
            "Auspicious muhurat & ceremony itinerary",
            "Google Maps venue links & guest RSVP",
          ],
        },
        punjabi: {
          title: "The Shahi Celebration — Punjabi Wedding",
          templateId: "template-wedding-punjabi",
          demoUrl: "/demo/wedding/punjabi",
          reason:
            "Vibrant Phulkari warmth and celebratory Punjabi grandeur for Sangeet, Anand Karaj, Jaago, and Reception.",
          highlights: [
            "Culturally inspired Punjabi reveal & motifs",
            "Multi-event schedule for Roka, Sangeet & Reception",
            "Interactive RSVP & Google Maps navigation",
          ],
        },
        muslim: {
          title: "The Noor-e-Nikah — Mughal Nikah & Walima",
          templateId: "template-wedding-muslim",
          demoUrl: "/demo/wedding/muslim",
          reason:
            "Emerald-and-gold architectural arches crafted respectfully for Nikah and Walima celebrations with family blessings.",
          highlights: [
            "Graceful emerald Mughal arch opening reveal",
            "Dedicated Nikah & Walima timings & venues",
            "Guest RSVP form & sharing card",
          ],
        },
        christian: {
          title: "The Cathedral Romance — Christian Wedding",
          templateId: "template-wedding-christian",
          demoUrl: "/demo/wedding/christian",
          reason:
            "Timeless rose, ivory, and cathedral elegance for holy matrimony vows, ceremony order, and evening reception.",
          highlights: [
            "Editorial cathedral invitation reveal",
            "Ceremony, vows & reception timetable",
            "Maps links & real-time RSVP management",
          ],
        },
        "luxury-destination": {
          title: "The Coastal Horizon — Destination Wedding",
          templateId: "template-wedding-luxury-destination",
          demoUrl: "/demo/wedding/destination",
          reason:
            "Begins with a cinematic airplane takeoff reveal into a boarding-pass invitation, travel route map, and destination itinerary.",
          highlights: [
            "Cinematic airplane takeoff & destination reveal",
            "Personalised boarding pass & venue route map",
            "Multi-day travel itinerary & guest RSVP",
          ],
        },
        "luxury-wedding": {
          title: "The Luxury Atelier — Haute Couture",
          templateId: "template-wedding-luxury-wedding",
          demoUrl: "/demo/wedding/luxury",
          reason:
            "Champagne-gold editorial sophistication for contemporary black-tie or couture destination celebrations.",
          highlights: [
            "Haute couture envelope & monogram reveal",
            "Refined multi-event itinerary & dress guide",
            "RSVP tracking & WhatsApp guest invites",
          ],
        },
      };

      const item = collectionMap[col] || collectionMap["royal-indian"];
      return {
        text: `A timeless choice for your wedding celebration:\n\n${getLiveOccasionPriceText(ctx, "wedding")}`,
        recommendation: {
          templateId: item.templateId,
          title: item.title,
          occasionLabel: "WEDDING INVITATION",
          reason: item.reason,
          highlights: item.highlights,
          demoUrl: item.demoUrl,
          createUrl: `/dashboard/create?occasion=wedding&collection=${col}`,
          occasionKey: "wedding",
          productSlug: "wedding",
        },
        priceOccasionKey: "wedding",
      };
    },
    getReplies: (ctx) => {
      const col = ctx.answers.weddingCol || "royal-indian";
      const demoSlugMap: Record<string, string> = {
        "royal-indian": "royal",
        "traditional-hindu": "hindu",
        punjabi: "punjabi",
        muslim: "muslim",
        christian: "christian",
        "luxury-destination": "destination",
        "luxury-wedding": "luxury",
      };
      const demoUrl = `/demo/wedding/${demoSlugMap[col] || "royal"}`;
      const createUrl = `/dashboard/create?occasion=wedding&collection=${col}`;

      return [
        { id: "wr-create", label: "Customise This Wedding Collection", action: "navigate", href: createUrl, variant: "primary" },
        { id: "wr-demo", label: "Preview Live Wedding Demo", action: "navigate", href: demoUrl },
        { id: "wr-other", label: "Compare Other Wedding Styles", action: "reply", nextNodeId: "wedding_tradition" },
        { id: "wr-restart", label: "Start Over", action: "restart", variant: "subtle" },
      ];
    },
  },

  // ---------------------------------------------------------------------------
  // 7. HELP ME CHOOSE (4-STEP GUIDED DISCOVERY)
  // ---------------------------------------------------------------------------
  choose_occasion: {
    id: "choose_occasion",
    getMessage: () => ({
      text: "I'd love to help you find the perfect match. ✨\n\nStep 1 of 4 — What occasion or feeling best fits your moment?",
    }),
    getReplies: () => [
      { id: "co-bday", label: "A Birthday Celebration", action: "reply", nextNodeId: "choose_recipient", setAnswer: { key: "chooseOccasion", value: "birthday" } },
      { id: "co-rom", label: "Romantic Gesture / Just Because", action: "reply", nextNodeId: "choose_recipient", setAnswer: { key: "chooseOccasion", value: "love" } },
      { id: "co-anniv", label: "Relationship or Wedding Anniversary", action: "reply", nextNodeId: "choose_recipient", setAnswer: { key: "chooseOccasion", value: "anniversary" } },
      { id: "co-apology", label: "Saying Sorry & Making Things Right", action: "reply", nextNodeId: "choose_recipient", setAnswer: { key: "chooseOccasion", value: "apology" } },
      { id: "co-wed", label: "Inviting Wedding Guests", action: "reply", nextNodeId: "choose_recipient", setAnswer: { key: "chooseOccasion", value: "wedding" } },
    ],
  },

  choose_recipient: {
    id: "choose_recipient",
    getMessage: () => ({
      text: "Step 2 of 4 — Who is this experience meant for?",
    }),
    getReplies: () => [
      { id: "cr-partner", label: "Romantic Partner / Spouse", action: "reply", nextNodeId: "choose_mood", setAnswer: { key: "chooseRecipient", value: "partner" } },
      { id: "cr-parent", label: "Mother or Father", action: "reply", nextNodeId: "choose_mood", setAnswer: { key: "chooseRecipient", value: "parent" } },
      { id: "cr-friend", label: "Best Friend / Sibling", action: "reply", nextNodeId: "choose_mood", setAnswer: { key: "chooseRecipient", value: "best_friend" } },
      { id: "cr-guests", label: "Wedding Guests & Family", action: "reply", nextNodeId: "choose_mood", setAnswer: { key: "chooseRecipient", value: "guests" } },
    ],
  },

  choose_mood: {
    id: "choose_mood",
    getMessage: () => ({
      text: "Step 3 of 4 — Which emotional mood should the opening set?",
    }),
    getReplies: () => [
      { id: "cm-rom", label: "Intimate & Romantic", action: "reply", nextNodeId: "choose_experience", setAnswer: { key: "chooseMood", value: "romantic" } },
      { id: "cm-joy", label: "Joyful & Festive", action: "reply", nextNodeId: "choose_experience", setAnswer: { key: "chooseMood", value: "joyful" } },
      { id: "cm-heart", label: "Sincere & Tender", action: "reply", nextNodeId: "choose_experience", setAnswer: { key: "chooseMood", value: "sincere" } },
      { id: "cm-regal", label: "Grand & Ceremonial", action: "reply", nextNodeId: "choose_experience", setAnswer: { key: "chooseMood", value: "regal" } },
    ],
  },

  choose_experience: {
    id: "choose_experience",
    getMessage: () => ({
      text: "Step 4 of 4 — Which interactive highlight sounds most memorable?",
    }),
    getReplies: () => [
      { id: "cx-letter", label: "Wax-Sealed Letters & Polaroids", action: "reply", nextNodeId: "choose_recommend", setAnswer: { key: "chooseExp", value: "letters" } },
      { id: "cx-timeline", label: "Live Countdown & Couple Timeline", action: "reply", nextNodeId: "choose_recommend", setAnswer: { key: "chooseExp", value: "timeline" } },
      { id: "cx-cake", label: "3D Cake Candles & Scratch Surprise", action: "reply", nextNodeId: "choose_recommend", setAnswer: { key: "chooseExp", value: "cake" } },
      { id: "cx-rsvp", label: "Event Itinerary, Maps & Guest RSVP", action: "reply", nextNodeId: "choose_recommend", setAnswer: { key: "chooseExp", value: "rsvp" } },
    ],
  },

  choose_recommend: {
    id: "choose_recommend",
    getMessage: (ctx) => {
      const occ = ctx.answers.chooseOccasion || "love";
      const rec = ctx.answers.chooseRecipient || "partner";
      const exp = ctx.answers.chooseExp || "letters";

      let occasionKey: "birthday" | "love" | "anniversary" | "apology" | "wedding" = "love";
      let templateId = "template-love-secret-world";
      let title = "The Secret World of Us";
      let reason =
        "Based on your answers, this intimate wax-sealed story with memory stars and love letters is the closest emotional fit.";

      if (occ === "wedding" || rec === "guests" || exp === "rsvp") {
        occasionKey = "wedding";
        templateId = "template-wedding-royal-indian";
        title = "Digital Wedding Atelier (7 Collections)";
        reason =
          "With multi-event itineraries, venue map directions, cultural reveals, and guest RSVP tracking, our Wedding Atelier gives guests an unforgettable welcome.";
      } else if (occ === "birthday" || exp === "cake" || rec === "parent" || rec === "best_friend") {
        occasionKey = "birthday";
        if (rec === "parent") {
          templateId = "template-birthday-mother";
          title = "Birthday Tribute (Mother / Father Editions)";
          reason =
            "Designed for heartfelt family appreciation with nostalgia polaroids, gratitude notes, and a celebration cake.";
        } else if (rec === "best_friend") {
          templateId = "template-birthday-best-friend";
          title = "Partners in Crime & Forever Friends";
          reason =
            "Captures inside jokes, candid memories, interactive balloons, and scratch-to-reveal treats for your best friend.";
        } else {
          templateId = "template-birthday-wonderland";
          title = "The Birthday Wonderland";
          reason =
            "Combines interactive 3D birthday cake candle-blowing, wish balloons, and a golden scratch-to-reveal surprise.";
        }
      } else if (occ === "apology") {
        occasionKey = "apology";
        templateId = "template-apology-letter";
        title = "A Little Sorry, A Lot of Love";
        reason =
          "Creates a gentle, respectful space to express sincere feelings, share promises, and offer redeemable care coupons.";
      } else if (occ === "anniversary" || exp === "timeline") {
        occasionKey = "anniversary";
        templateId = "template-anniversary-forever";
        title = "Our Forever Story";
        reason =
          "Built around your live relationship counter, Then vs Now slider, milestone chapters, and anniversary vinyl soundtrack.";
      }

      const recommendation = buildRecommendationFromPresentation(
        templateId,
        title,
        reason,
        occasionKey,
        occasionKey
      );

      return {
        text: `Here is my curated recommendation based on your answers:\n\n${getLiveOccasionPriceText(ctx, occasionKey)}`,
        recommendation,
        priceOccasionKey: occasionKey,
      };
    },
    getReplies: (ctx) => {
      const occ = ctx.answers.chooseOccasion || "love";
      const rec = ctx.answers.chooseRecipient || "partner";
      const exp = ctx.answers.chooseExp || "letters";

      let targetOcc: "birthday" | "love" | "anniversary" | "apology" | "wedding" = "love";
      if (occ === "wedding" || rec === "guests" || exp === "rsvp") targetOcc = "wedding";
      else if (occ === "birthday" || exp === "cake" || rec === "parent" || rec === "best_friend") targetOcc = "birthday";
      else if (occ === "apology") targetOcc = "apology";
      else if (occ === "anniversary" || exp === "timeline") targetOcc = "anniversary";

      const demoHref =
        targetOcc === "wedding"
          ? "/weddings"
          : targetOcc === "birthday"
          ? "/birthdays"
          : `/demo/${targetOcc}`;

      return [
        { id: "cr-go", label: "Start Creating This Experience", action: "navigate", href: `/dashboard/create?occasion=${targetOcc}`, variant: "primary" },
        { id: "cr-view", label: "Explore Samples & Collections", action: "navigate", href: demoHref },
        { id: "cr-again", label: "Answer Questions Again", action: "reply", nextNodeId: "choose_occasion" },
        { id: "cr-home", label: "Back to Main Menu", action: "restart", variant: "subtle" },
      ];
    },
  },

  // ---------------------------------------------------------------------------
  // 8. WEBSITE & PUBLISHING HELP (FACT-GROUNDED, LIVE PRICING)
  // ---------------------------------------------------------------------------
  help_menu: {
    id: "help_menu",
    getMessage: () => ({
      text: "I'm happy to help with anything about creating, customising, hosting, paying for, or sharing your ExpertoMemories gift. ✨\n\nChoose a topic below:",
    }),
    getReplies: () => [
      { id: "hm-create", label: "How to Create a Gift", action: "reply", nextNodeId: "help_create" },
      { id: "hm-custom", label: "How Customisation Works", action: "reply", nextNodeId: "help_customise" },
      { id: "hm-draft", label: "Saving Drafts & Previewing", action: "reply", nextNodeId: "help_draft" },
      { id: "hm-publish", label: "How Publishing Works", action: "reply", nextNodeId: "help_publish" },
      { id: "hm-hosting", label: "What Hosting Includes", action: "reply", nextNodeId: "help_hosting" },
      { id: "hm-domain", label: "Custom Domain Add-on", action: "reply", nextNodeId: "help_domain" },
      { id: "hm-payment", label: "How Payment Works (UPI)", action: "reply", nextNodeId: "help_payment" },
      { id: "hm-orders", label: "Find Orders & Published Gifts", action: "reply", nextNodeId: "help_orders" },
      { id: "hm-pricing", label: "Live Experience Pricing", action: "reply", nextNodeId: "help_pricing", variant: "primary" },
    ],
  },

  help_create: {
    id: "help_create",
    getMessage: () => ({
      text: "Creating a gift takes just a few minutes:\n\n1. Choose your occasion from Explore Gifts, Birthdays, Weddings, or Create New Gift.\n2. Sign in or create a free ExpertoMemories account.\n3. Enter your names and dates to open the Visual Studio Editor — completely free with no payment required upfront.",
    }),
    getReplies: () => [
      { id: "hc-start", label: "Create a New Gift Now", action: "navigate", href: "/dashboard/create", variant: "primary" },
      { id: "hc-custom", label: "Next: How Customisation Works", action: "reply", nextNodeId: "help_customise" },
      { id: "hc-back-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_customise: {
    id: "help_customise",
    getMessage: () => ({
      text: "In our self-service Visual Studio Editor:\n• Edit headings, personal notes, event itineraries, and dates.\n• Upload your own photographs and choose or upload background audio.\n• Switch themes & colour palettes anytime.\n• On mobile, tap any editable element directly in the live preview to adjust it.\n• Optional bcrypt password protection can be turned on in Access & Security.",
    }),
    getReplies: () => [
      { id: "hcu-draft", label: "Saving Drafts & Autosave", action: "reply", nextNodeId: "help_draft" },
      { id: "hcu-prev", label: "Previewing Your Gift", action: "reply", nextNodeId: "help_preview" },
      { id: "hcu-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_draft: {
    id: "help_draft",
    getMessage: () => ({
      text: "Your work is preserved automatically:\n• The Visual Studio Editor debounces and autosaves changes to your account, alongside a manual Save button in the top bar.\n• You can leave anytime and reopen any draft from My Dashboard under Draft Projects.\n• Previewing on mobile and desktop is always 100% free before publishing.",
    }),
    getReplies: () => [
      { id: "hd-dash", label: "Go to My Dashboard", action: "navigate", href: "/dashboard", variant: "primary" },
      { id: "hd-prev", label: "How Full Preview Works", action: "reply", nextNodeId: "help_preview" },
      { id: "hd-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_preview: {
    id: "help_preview",
    getMessage: () => ({
      text: "You can test the complete recipient experience before paying a rupee:\n• On desktop, click Preview in the editor header to launch the full-screen preview modal (including the opening animation and music).\n• On mobile, tap Preview in the top switcher bar to experience the full opening animation and all sections, then tap Back to Edit anytime.",
    }),
    getReplies: () => [
      { id: "hpv-pub", label: "Next: Publishing Live", action: "reply", nextNodeId: "help_publish", variant: "primary" },
      { id: "hpv-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_publish: {
    id: "help_publish",
    getMessage: () => ({
      text: "When your preview feels just right:\n1. Click Publish & Pay inside the Visual Studio Editor.\n2. Choose optional Website Password Protection (Free) or Custom Domain Add-on if desired.\n3. Complete the one-time publishing payment.\n4. Once confirmed, your permanent private /gift/your-slug link goes live with a 1-click WhatsApp share button and printable QR gift card.",
    }),
    getReplies: () => [
      { id: "hp-host", label: "What Hosting Includes", action: "reply", nextNodeId: "help_hosting" },
      { id: "hp-pay", label: "How UPI Payment Works", action: "reply", nextNodeId: "help_payment" },
      { id: "hp-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_hosting: {
    id: "help_hosting",
    getMessage: (ctx) => {
      const { pricing } = ctx;
      if (pricing.status !== "loaded") {
        return {
          text: "I cannot confirm live hosting terms right now, so please check our FAQ or Publishing & Pricing summary before checkout.",
          links: [{ label: "View FAQ", href: "/faq" }],
        };
      }
      const months = pricing.hostingDurationMonths || 12;
      const policy =
        pricing.renewalPolicy ||
        `${months} months of high-speed cloud hosting & SSL is included with your one-time publishing fee, with optional annual renewal afterwards.`;
      return {
        text: `Every published ExpertoMemories website includes ${months} full months of high-speed global CDN cloud hosting and SSL security — with zero recurring monthly subscriptions.\n\nPolicy: ${policy}`,
      };
    },
    getReplies: () => [
      { id: "hh-domain", label: "Custom Domain Add-on Details", action: "reply", nextNodeId: "help_domain" },
      { id: "hh-faq", label: "Read Full FAQ", action: "navigate", href: "/faq" },
      { id: "hh-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_domain: {
    id: "help_domain",
    getMessage: (ctx) => {
      const { pricing } = ctx;
      if (pricing.status !== "loaded") {
        return {
          text: "I cannot confirm the current custom domain add-on price right now — please check the Publishing & Pricing modal in your editor for exact live details.",
        };
      }
      const domainPrice =
        typeof pricing.customDomainPrice === "number"
          ? formatCurrency(pricing.customDomainPrice, pricing.currency)
          : "configured at checkout";
      const cname = pricing.cnameTarget || "our guided CNAME target";
      return {
        text: `Your gift automatically includes a free hosted link (expertomemories.shop/gift/...).\n\nIf you'd like your own branded web address (e.g., www.yourstory.love), you can select the optional Connect Custom Domain add-on (${domainPrice} for setup & 1st year guidance) during publishing or from your dashboard.\n\nWe guide you to point your domain via CNAME (${cname}) while you retain full domain ownership.`,
      };
    },
    getReplies: () => [
      { id: "hdn-pay", label: "How Payment Works", action: "reply", nextNodeId: "help_payment" },
      { id: "hdn-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_payment: {
    id: "help_payment",
    getMessage: (ctx) => {
      const { pricing } = ctx;
      if (pricing.status !== "loaded") {
        return {
          text: "I cannot confirm active payment methods right now. You can verify the available payment options directly inside Publishing & Pricing or Checkout.",
          links: [{ label: "View Checkout / Publishing", href: "/dashboard" }],
        };
      }
      const mode = pricing.paymentMethodsAllowed || "upi_only";
      const methodDesc =
        mode === "upi_only"
          ? "ExpertoMemories currently accepts Direct UPI payments (scan the verified QR code or use any UPI app such as GPay, PhonePe, Paytm, or BHIM, then submit your 12-digit UTR reference number for verification)."
          : mode === "razorpay_only"
          ? "Payments are processed securely via our online payment gateway during checkout."
          : "You can complete payment securely using Direct UPI (QR + 12-digit UTR verification) or supported checkout methods.";
      return {
        text: `${methodDesc}\n\nYour gift only needs a one-time payment when you're ready to publish live — creating and previewing is always free.`,
      };
    },
    getReplies: () => [
      { id: "hpm-orders", label: "Where to Track Payment & Orders", action: "reply", nextNodeId: "help_orders" },
      { id: "hpm-pricing", label: "View Live Catalogue Prices", action: "reply", nextNodeId: "help_pricing" },
      { id: "hpm-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_orders: {
    id: "help_orders",
    getMessage: () => ({
      text: "You can access all saved drafts, live published gift links, wedding guest RSVPs, UPI verification statuses, and printable QR sharing cards inside My Dashboard.\n\nIf you need personal assistance with an existing order, please sign in to your dashboard or email support@expertomemories.shop with your Order ID.",
      links: [{ label: "Open My Dashboard", href: "/dashboard" }],
    }),
    getReplies: () => [
      { id: "ho-dash", label: "Go to My Dashboard", action: "navigate", href: "/dashboard", variant: "primary" },
      { id: "ho-faq", label: "Read FAQ", action: "navigate", href: "/faq" },
      { id: "ho-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },

  help_pricing: {
    id: "help_pricing",
    getMessage: (ctx) => {
      const { pricing } = ctx;
      if (pricing.status !== "loaded") {
        return {
          text:
            pricing.status === "loading"
              ? "I'm fetching live pricing from our platform configuration now..."
              : "I couldn't confirm live pricing right now. Please view each gift collection page or the Publishing & Pricing modal in your editor for exact current prices.",
          links: [
            { label: "Relationship Gifts", href: "/gifts" },
            { label: "Birthdays", href: "/birthdays" },
            { label: "Weddings", href: "/weddings" },
          ],
        };
      }

      const occasions: Array<{ label: string; key: string }> = [
        { label: "Anniversary Experience", key: "anniversary" },
        { label: "Birthday Wonderland", key: "birthday" },
        { label: "Love & Romance", key: "love" },
        { label: "Apology & Reconciliation", key: "apology" },
        { label: "Digital Wedding Atelier", key: "wedding" },
      ];

      const lines = occasions
        .map((item) => {
          const val = pricing.occasionPrices?.[item.key];
          return typeof val === "number" && val > 0
            ? `• ${item.label}: ${formatCurrency(val, pricing.currency)}`
            : null;
        })
        .filter(Boolean);

      const months = pricing.hostingDurationMonths || 12;
      const domainLine =
        typeof pricing.customDomainPrice === "number"
          ? `\n• Optional Custom Domain Add-on: +${formatCurrency(pricing.customDomainPrice, pricing.currency)}`
          : "";

      return {
        text: `Here is our current live one-time publishing pricing (each includes ${months} months of cloud hosting; drafting & previewing are free):\n\n${lines.join("\n")}${domainLine}`,
      };
    },
    getReplies: () => [
      { id: "hpr-choose", label: "Help Me Choose a Gift", action: "reply", nextNodeId: "choose_occasion", variant: "primary" },
      { id: "hpr-pay", label: "How UPI Payment Works", action: "reply", nextNodeId: "help_payment" },
      { id: "hpr-help", label: "All Help Topics", action: "reply", nextNodeId: "help_menu", variant: "subtle" },
    ],
  },
};
