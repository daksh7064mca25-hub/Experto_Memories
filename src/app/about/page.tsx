import Link from "next/link";
import { Metadata } from "next";
import { PublicHeader } from "@/components/navigation/PublicHeader";
import { LegalFooter } from "@/components/navigation/LegalFooter";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { ArrowRight, Heart, Lock, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About ExpertoMemories | Interactive Digital Gifting Studio",
  description:
    "Discover the story behind ExpertoMemories — crafting interactive digital keepsakes, love books, anniversary museums, and bespoke wedding invitation websites.",
};

export default function AboutPage() {
  const hasFounder = isConfiguredValue(BUSINESS_IDENTITY.founderName);
  const hasFounderBio = isConfiguredValue(BUSINESS_IDENTITY.founderBio);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#211715] font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-12 sm:py-16 space-y-12">
        <div className="space-y-4 border-b border-[#EAE3D9] pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#541D2B]/10 text-[#541D2B] border border-[#541D2B]/15 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Sparkles size={12} />
            <span>Our Studio Story</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#211715]">
            Some Moments Deserve More Than a Message
          </h1>
          <p className="text-xs sm:text-base text-[#57534E] leading-relaxed">
            ExpertoMemories was created to turn heartfelt words, cherished photographs, and shared music into private, interactive digital keepsakes that feel personal, unhurried, and unforgettable.
          </p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-7 space-y-3">
            <Heart size={20} className="text-[#541D2B]" />
            <h2 className="font-serif text-xl font-bold text-[#211715]">
              Editorial Craftsmanship
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Every template — from turning-page Love Books to 7 cultural Wedding collections — is designed for mobile and desktop reading with thoughtful typography, tactile reveals, and gentle motion.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-7 space-y-3">
            <Lock size={20} className="text-[#541D2B]" />
            <h2 className="font-serif text-xl font-bold text-[#211715]">
              Privacy-First Keepsakes
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              Your photos and letters stay private — never indexed on public feeds, never sold, and optionally protected with a personal passphrase before your recipient unlocks the story.
            </p>
          </div>
        </section>

        {/* Founder Section (hidden cleanly until configured in business-identity.ts) */}
        {hasFounder && (
          <section className="rounded-3xl bg-white border border-[#EAE3D9] p-6 sm:p-8 space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#541D2B] font-bold">
              {isConfiguredValue(BUSINESS_IDENTITY.founderRole)
                ? BUSINESS_IDENTITY.founderRole
                : "Founder"}
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#211715]">
              {BUSINESS_IDENTITY.founderName}
            </h2>
            {hasFounderBio && (
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                {BUSINESS_IDENTITY.founderBio}
              </p>
            )}
          </section>
        )}

        <div className="rounded-3xl bg-[#541D2B] text-[#FAF7F2] p-7 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="font-serif text-2xl font-bold">
              Ready to craft your keepsake?
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF7F2]/85">
              Personalise and preview 100% free before publishing.
            </p>
          </div>
          <Link
            href="/dashboard/create"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-full text-xs font-serif font-bold bg-[#E7C68C] hover:bg-[#F2D8A7] text-[#24060E] transition-colors"
          >
            <span>Start Creating Free</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </main>

      <LegalFooter />
    </div>
  );
}
