import Link from "next/link";
import { Metadata } from "next";
import { PublicHeader } from "@/components/navigation/PublicHeader";
import { LegalFooter } from "@/components/navigation/LegalFooter";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact & Studio Concierge | ExpertoMemories",
  description:
    "Reach the ExpertoMemories studio team for gift website support, UPI payment verification assistance, custom domain setup, or privacy inquiries.",
};

export default function ContactPage() {
  const hasPhone = isConfiguredValue(BUSINESS_IDENTITY.phoneWhatsApp);
  const hasWa = isConfiguredValue(BUSINESS_IDENTITY.whatsAppNumberDigits);
  const hasHours = isConfiguredValue(BUSINESS_IDENTITY.supportHours);
  const hasAddress = isConfiguredValue(BUSINESS_IDENTITY.registeredAddress);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#211715] font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-12 sm:py-16 space-y-10">
        <div className="space-y-4 border-b border-[#EAE3D9] pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#541D2B]/10 text-[#541D2B] border border-[#541D2B]/15 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Mail size={12} />
            <span>Studio Concierge</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#211715]">
            Contact ExpertoMemories
          </h1>
          <p className="text-xs sm:text-base text-[#57534E] leading-relaxed max-w-2xl">
            Have a question about personalising a gift, verifying a UPI payment, or setting up a custom domain? Our team is here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email Concierge */}
          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-8 space-y-4 shadow-2xs">
            <div className="w-11 h-11 rounded-2xl bg-[#541D2B] text-[#E7C68C] flex items-center justify-center">
              <Mail size={20} />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#211715]">
              Email Support
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Write to us anytime with your Order Number or registered email address for prompt assistance.
            </p>
            <a
              href={`mailto:${BUSINESS_IDENTITY.supportEmail}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full text-xs font-serif font-bold bg-[#541D2B] hover:bg-[#3E131E] text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#541D2B]"
            >
              <span>{BUSINESS_IDENTITY.supportEmail}</span>
              <ArrowRight size={13} />
            </a>
          </div>

          {/* WhatsApp / Phone / Hours (only rendered when configured) */}
          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-8 space-y-4 shadow-2xs">
            <div className="w-11 h-11 rounded-2xl bg-[#FAF1F0] text-[#541D2B] border border-[#D9A6B5]/50 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <h2 className="font-serif text-xl font-bold text-[#211715]">
              Quick Self-Service &amp; Policies
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Check instant answers in our FAQ hub or review our hosting, privacy, and refund policies.
            </p>
            <div className="space-y-2 text-xs text-[#57534E]">
              {hasHours && (
                <p className="flex items-center gap-2">
                  <Clock size={14} className="text-[#541D2B] shrink-0" />
                  <span>{BUSINESS_IDENTITY.supportHours}</span>
                </p>
              )}
              {hasPhone && (
                <p className="flex items-center gap-2">
                  <MessageCircle size={14} className="text-[#541D2B] shrink-0" />
                  <span>{BUSINESS_IDENTITY.phoneWhatsApp}</span>
                </p>
              )}
              {hasAddress && (
                <p className="flex items-start gap-2">
                  <MapPin size={14} className="text-[#541D2B] shrink-0 mt-0.5" />
                  <span>{BUSINESS_IDENTITY.registeredAddress}</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {hasWa && (
                <a
                  href={`https://wa.me/${BUSINESS_IDENTITY.whatsAppNumberDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-serif font-bold bg-[#FAF1F0] text-[#541D2B] border border-[#D9A6B5] hover:bg-[#F5E3E6]"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp Concierge</span>
                </a>
              )}
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-serif font-bold bg-[#FAF7F2] text-[#211715] border border-[#EAE3D9] hover:bg-[#F2EDE5]"
              >
                <span>Visit FAQ Hub</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <LegalFooter />
    </div>
  );
}
