import { PublicHeader } from "@/components/navigation/PublicHeader";
import { LegalFooter } from "@/components/navigation/LegalFooter";
import { BusinessIdentityNotice } from "@/components/legal/BusinessIdentityNotice";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";
import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, CheckCircle2, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions | ExpertoMemories Studio",
  description:
    "Review the Terms of Service for ExpertoMemories. Covers customer content ownership, cloud hosting duration, custom domain add-ons, and acceptable use policies.",
};

export default function TermsAndConditionsPage() {
  const lastUpdated = "November 22, 2026";

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#211715] font-sans selection:bg-[#541D2B] selection:text-[#FAF7F2]">
      {/* UNIVERSAL NAVBAR */}
      <PublicHeader />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-10 pb-24 sm:py-16 space-y-12">
        {/* Title Header */}
        <div className="space-y-4 border-b border-[#EAE3D9] pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#541D2B]/8 text-[#541D2B] border border-[#541D2B]/15 text-[11px] font-mono font-bold uppercase tracking-wider">
            <FileText size={13} />
            <span>Customer Agreement</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#211715]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs sm:text-sm text-[#78716C] font-mono">
            Last Updated: {lastUpdated} &bull; Effective Immediately
          </p>
        </div>

        {/* Business Entity Notice */}
        <BusinessIdentityNotice />

        {/* Section 1: Services Offered */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            1. Description of Services
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            ExpertoMemories provides a bespoke digital gifting and event invitation platform enabling customers to design, customize, preview, and publish interactive, mobile-optimized websites for personal celebrations including romantic milestones, anniversaries, apologies, birthdays, and weddings.
          </p>
        </section>

        {/* Section 2: Free Preview & Publishing Fees */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            2. Free Preview &amp; One-Time Publishing Fees
          </h2>
          <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-[#57534E] leading-relaxed">
            <li><strong>Free Unlimited Previews:</strong> You may customize text, upload photos, change themes, and preview your interactive website across mobile and desktop devices without charge.</li>
            <li><strong>One-Time Publishing Fee ({CENTRAL_PRICING.gstNote}):</strong> When you choose to publish your website live to a private shareable web link (e.g., <code>expertomemories.shop/gift/...</code>), a one-time publishing fee applies as shown at checkout, inclusive of GST.</li>
            <li><strong>No Auto-Renewing Subscriptions:</strong> ExpertoMemories does not charge automatic recurring monthly subscriptions.</li>
          </ul>
        </section>

        {/* Section 3: Hosting Duration & Renewal Policy */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            3. 12-Month Hosting, Renewal &amp; Expiry Policy
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            {CENTRAL_PRICING.hostingSummary}. Every published website includes 12 full months of cloud hosting on global edge infrastructure — not an unrealistic &ldquo;forever free lifetime&rdquo; claim.{" "}
            {isConfiguredValue(BUSINESS_IDENTITY.renewalPriceText)
              ? `After 12 months, optional annual renewal is ${BUSINESS_IDENTITY.renewalPriceText}.`
              : "After 12 months, optional annual renewal applies from your dashboard."}{" "}
            If you do not renew before expiry, your public gift link pauses safely during{" "}
            {isConfiguredValue(BUSINESS_IDENTITY.hostingExpiryGraceDays) ? (
              <>
                a <strong>{BUSINESS_IDENTITY.hostingExpiryGraceDays}-day grace period</strong>
              </>
            ) : (
              "a post-expiry grace period"
            )}{" "}
            so your memories and photos are not immediately deleted and can be restored upon renewal in your dashboard.
          </p>
        </section>

        {/* Section 4: Custom Domain Names */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            4. Custom Domain Add-Ons (+{formatINR(CENTRAL_PRICING.customDomainPrice)} {CENTRAL_PRICING.gstNote})
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            If you select the optional Custom Domain Add-on (+{formatINR(CENTRAL_PRICING.customDomainPrice)} {CENTRAL_PRICING.gstNote}, e.g., <code>riyaandrahul.com</code>), the first year of domain configuration guidance and SSL mapping to our CNAME (<code>{CENTRAL_PRICING.cnameTarget}</code>) is included. Subsequent domain registrar renewal after Year 1 is managed directly by you or renewed at prevailing rates.
          </p>
        </section>

        {/* Section 5: Content Ownership & Acceptable Use */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            5. User Content &amp; Prohibited Conduct
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            You retain 100% intellectual property ownership of all personal photographs, text, and media you upload to ExpertoMemories. You grant us a limited, worldwide license solely to store, process, and display your content to fulfill your website.
          </p>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            You agree not to upload content that is unlawful, defamatory, non-consensually explicit, harassing, infringing upon third-party copyrights, or violating the privacy rights of others. ExpertoMemories reserves the right to immediately unpublish any website found in violation of these standards.
          </p>
        </section>

        {/* Section 6: Limitation of Liability & Governing Law */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#211715]">
            6. Limitation of Liability &amp; Governing Law
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            ExpertoMemories is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. While we maintain 99.9% uptime across Cloudflare&rsquo;s global edge network, we cannot be held liable for temporary interruptions caused by third-party telecoms, natural disasters, or internet outages. To the maximum extent permitted by applicable law, our aggregate liability shall not exceed the amount actually paid by you for the specific website project.
          </p>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            These terms are governed by the laws of India. For dispute resolution or legal notices, contact{" "}
            <a href="mailto:support@expertomemories.shop" className="text-[#541D2B] font-semibold underline">
              support@expertomemories.shop
            </a>.
          </p>
        </section>
      </main>

      <LegalFooter />
    </div>
  );
}
