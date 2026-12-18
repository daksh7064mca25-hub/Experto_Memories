import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { CENTRAL_PRICING } from "@/config/central-pricing";

export function LegalFooter() {
  return (
    <footer className="w-full bg-[#211715] text-[#C8C2BC] pt-12 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] sm:pb-14 px-6 sm:px-10 border-t border-[#3A2D2A] text-xs font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group" aria-label="ExpertoMemories Home">
              <div className="relative h-8 w-auto shrink-0 flex items-center">
                <Image
                  src="/branding/expertomemories-monogram.png"
                  alt="ExpertoMemories EM Monogram"
                  width={505}
                  height={321}
                  className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="font-serif font-bold text-xl tracking-tight text-[#FAF7F2]">
                {BUSINESS_IDENTITY.brandName}
              </span>
            </Link>
            <p className="text-xs text-[#C8C2BC] leading-relaxed max-w-sm">
              Bespoke interactive digital gift websites and wedding invitations crafted with care and hosted on Cloudflare&rsquo;s global edge network.
            </p>
            <p className="text-[11px] text-[#B8B0A8]">
              {CENTRAL_PRICING.hostingSummary} &bull;{" "}
              <Link href="/faq#hosting-expiry" className="text-[#E6C687] underline font-semibold">
                What happens on expiry
              </Link>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-[11px] font-sans font-bold tracking-widest text-[#FAF7F2] uppercase">
              Explore
            </p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/gifts" className="hover:text-white transition-colors">
                  Love &amp; Relationship Gifts
                </Link>
              </li>
              <li>
                <Link href="/weddings" className="hover:text-white transition-colors">
                  Wedding Invitations
                </Link>
              </li>
              <li>
                <Link href="/dashboard/create" className="hover:text-white transition-colors">
                  Create Your Gift
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ Hub
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-[11px] font-sans font-bold tracking-widest text-[#FAF7F2] uppercase">
              Legal &amp; Support
            </p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-white transition-colors">
                  Refund &amp; Cancellation
                </Link>
              </li>
            </ul>
            <div className="pt-2 space-y-1 text-[11px] text-[#B8B0A8]">
              <p>
                Support:{" "}
                <a href={`mailto:${BUSINESS_IDENTITY.supportEmail}`} className="text-[#E6C687] hover:underline">
                  {BUSINESS_IDENTITY.supportEmail}
                </a>
              </p>
              {isConfiguredValue(BUSINESS_IDENTITY.legalBusinessName) && (
                <p>Legal Entity: {BUSINESS_IDENTITY.legalBusinessName}</p>
              )}
              {isConfiguredValue(BUSINESS_IDENTITY.gstin) && (
                <p>GSTIN: {BUSINESS_IDENTITY.gstin}</p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#3A2D2A] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#B8B0A8]">
          <p>&copy; {new Date().getFullYear()} {BUSINESS_IDENTITY.brandName}. All rights reserved.</p>
          <p className="font-serif italic text-xs text-[#C8C2BC]">
            &ldquo;Some moments deserve more than a message.&rdquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
