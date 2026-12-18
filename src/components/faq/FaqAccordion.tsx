"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";

export interface FaqItem {
  id: string;
  category: "Getting Started" | "Customization" | "Payments & Publishing" | "Sharing & Domains";
  q: string;
  a: string;
}

const UPI_VERIFICATION_NOTE = isConfiguredValue(BUSINESS_IDENTITY.manualUpiVerificationWindow)
  ? `UPI transfers with a 12-digit UTR reference are typically verified within ${BUSINESS_IDENTITY.manualUpiVerificationWindow}.`
  : "UPI transfers with a 12-digit UTR reference are verified promptly by our studio team after submission.";

export const FAQ_DATA: FaqItem[] = [
  {
    id: "what-is-expertomemories",
    category: "Getting Started",
    q: "What is ExpertoMemories?",
    a: "ExpertoMemories is a luxury digital gifting studio where you create personalised, interactive gift websites for your loved ones. Rather than sending a fleeting text or a static card, you build a private, cinematic web experience complete with handwritten love letters, polaroid photo memories, background acoustic music, couple games, and interactive surprises.",
  },
  {
    id: "pricing-overview",
    category: "Payments & Publishing",
    q: "How much does it cost to publish a gift website?",
    a: `All prices are one-time publishing fees inclusive of GST and 12 months of cloud hosting: Anniversary (${formatINR(CENTRAL_PRICING.occasionPrices.anniversary)}), Apology (${formatINR(CENTRAL_PRICING.occasionPrices.apology)}), Birthday (${formatINR(CENTRAL_PRICING.occasionPrices.birthday)}), Love & Romance (${formatINR(CENTRAL_PRICING.occasionPrices.love)}), and Wedding Invitations (${formatINR(CENTRAL_PRICING.occasionPrices.wedding)}). Optional custom domain setup is +${formatINR(CENTRAL_PRICING.customDomainPrice)} (${CENTRAL_PRICING.gstNote}).`,
  },
  {
    id: "is-customization-free",
    category: "Getting Started",
    q: "Is personalisation and live preview really free?",
    a: "Yes, 100%. You can start as a guest without even creating an account, write your letters, upload photographs, and preview your complete mobile and desktop experience before paying a single rupee.",
  },
  {
    id: "can-i-customize-myself",
    category: "Getting Started",
    q: "Can I personalise my gift website myself?",
    a: "Yes, completely! Our self-service Visual Studio Editor requires no technical knowledge or coding skills. You can write your own personal notes, upload photographs, choose background music, adjust colour themes, and reorder sections with simple visual controls.",
  },
  {
    id: "payment-upi-verification",
    category: "Payments & Publishing",
    q: "How does payment and UPI verification work?",
    a: `We currently accept direct UPI payments (Google Pay, PhonePe, Paytm, BHIM, or any UPI app). After scanning the QR or paying the exact order total, submit your 12-digit UTR reference number. ${UPI_VERIFICATION_NOTE}`,
  },
  {
    id: "delivery-time",
    category: "Payments & Publishing",
    q: "How quickly is my gift link delivered after payment?",
    a: "Your live website link (e.g. expertomemories.shop/gift/your-story) and printable QR gift card are unlocked as soon as your UPI payment is verified. You can also continue editing text or photographs anytime from your dashboard.",
  },
  {
    id: "how-long-accessible",
    category: "Payments & Publishing",
    q: "How long does hosting last, and what happens on expiry?",
    a: `Every published website includes 12 full months of cloud hosting on Cloudflare's global edge network. ${CENTRAL_PRICING.expiryPolicyShort} You can renew from your dashboard whenever you wish.`,
  },
  {
    id: "refund-policy",
    category: "Payments & Publishing",
    q: "What is your refund and cancellation policy?",
    a: "Because you can personalise and preview 100% of your website before paying, live published websites are generally non-refundable once delivered. Duplicate payments, technical failures we cannot resolve, or pre-delivery cancellations are eligible for full review under our Refund Policy (/refund).",
  },
  {
    id: "add-photos-and-music",
    category: "Customization",
    q: "Can I add my own photographs and music?",
    a: "Yes! You can upload high-resolution photographs directly into your memory gallery and upload custom MP3/WAV audio tracks, or choose from our pre-cleared collection of romantic acoustic soundtracks.",
  },
  {
    id: "password-protection",
    category: "Customization",
    q: "Can I password-protect my gift?",
    a: "Yes. In the editor's Privacy tab, you can enable password protection and set a personal passphrase along with a secret hint. Only someone who enters the correct password can unlock and view your letters and memories.",
  },
  {
    id: "share-through-whatsapp",
    category: "Sharing & Domains",
    q: "Can I share my gift through WhatsApp?",
    a: "Yes! Your published website includes a pre-formatted WhatsApp share button that generates an elegant message and your private link, designed specifically for a magical mobile viewing experience.",
  },
  {
    id: "custom-domain",
    category: "Sharing & Domains",
    q: "Can I add a custom domain like www.mygift.in?",
    a: `Yes! You can add the optional Custom Domain add-on (+${formatINR(CENTRAL_PRICING.customDomainPrice)} ${CENTRAL_PRICING.gstNote}) during checkout or from your dashboard, then point your domain's CNAME record to ${CENTRAL_PRICING.cnameTarget}.`,
  },
];

interface Props {
  initialOpenIndex?: number | null;
  showCategoryFilter?: boolean;
}

export function FaqAccordion({ initialOpenIndex = 0, showCategoryFilter = true }: Props) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    new Set(initialOpenIndex !== null && FAQ_DATA[initialOpenIndex] ? [FAQ_DATA[initialOpenIndex].id] : [])
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Getting Started", "Customization", "Payments & Publishing", "Sharing & Domains"];

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredItems =
    selectedCategory === "All"
      ? FAQ_DATA
      : FAQ_DATA.filter((item) => item.category === selectedCategory);

  return (
    <div className="w-full">
      {/* Category Pills (Subtle filtering) */}
      {showCategoryFilter && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-sans tracking-wide transition-all shrink-0 select-none ${
                  isSelected
                    ? "bg-[#541D2B] text-white shadow-xs font-medium"
                    : "bg-[#FAF7F2] text-[#57534E] border border-[#EAE3D9] hover:border-[#C5A36A] hover:text-[#211715]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Accordion Cards */}
      <div className="space-y-3.5">
        {filteredItems.map((item, idx) => {
          const isOpen = openIds.has(item.id);
          const controlsId = `faq-answer-${item.id}`;
          const buttonId = `faq-button-${item.id}`;

          return (
            <div
              key={item.id}
              className={`rounded-2xl sm:rounded-3xl border transition-all duration-300 overflow-hidden ${
                isOpen
                  ? "bg-white border-[#C5A36A]/60 shadow-md shadow-[#541D2B]/5 ring-1 ring-[#C5A36A]/20"
                  : "bg-white/70 hover:bg-white border-[#EAE3D9] hover:border-[#C5A36A]/40 shadow-xs"
              }`}
            >
              <button
                id={buttonId}
                type="button"
                onClick={() => toggleFaq(item.id)}
                aria-expanded={isOpen}
                aria-controls={controlsId}
                className="w-full py-4 sm:py-5 px-5 sm:px-7 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#541D2B] focus-visible:ring-offset-2 rounded-2xl transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-3 sm:gap-3.5 pr-2">
                  <span
                    className={`mt-0.5 text-[10px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded-md transition-colors shrink-0 ${
                      isOpen
                        ? "bg-[#541D2B]/10 text-[#541D2B]"
                        : "bg-[#FAF7F2] text-[#78716C] group-hover:text-[#541D2B]"
                    }`}
                  >
                    {item.category}
                  </span>
                  <span className="font-serif font-bold text-sm sm:text-base text-[#211715] group-hover:text-[#541D2B] transition-colors leading-snug">
                    {item.q}
                  </span>
                </div>

                {/* Animated Plus / Minus Indicator */}
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isOpen
                      ? "bg-[#541D2B] text-white rotate-90"
                      : "bg-[#FAF7F2] text-[#541D2B] border border-[#EAE3D9] group-hover:border-[#C5A36A]"
                  }`}
                  aria-hidden="true"
                >
                  {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                </div>
              </button>

              {/* Collapsible Answer Container */}
              <div
                id={controlsId}
                role="region"
                aria-labelledby={buttonId}
                className={`transition-all duration-300 ease-in-out overflow-hidden ${
                  isOpen ? "max-h-96 opacity-100 block" : "max-h-0 opacity-0 hidden"
                }`}
              >
                <div className="px-5 sm:px-7 pb-5 pt-1 text-xs sm:text-sm text-[#57534E] leading-relaxed border-t border-[#F2EDE5] font-sans">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
