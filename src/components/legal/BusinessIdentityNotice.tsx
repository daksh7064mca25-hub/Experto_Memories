import { BUSINESS_IDENTITY, isConfiguredValue } from "@/config/business-identity";
import { CENTRAL_PRICING, formatINR } from "@/config/central-pricing";

export function BusinessIdentityNotice() {
  const hasLegalName = isConfiguredValue(BUSINESS_IDENTITY.legalBusinessName);
  const hasGstin = isConfiguredValue(BUSINESS_IDENTITY.gstin);
  const hasAddress = isConfiguredValue(BUSINESS_IDENTITY.registeredAddress);
  const hasPhone = isConfiguredValue(BUSINESS_IDENTITY.phoneWhatsApp);
  const hasGrievanceName = isConfiguredValue(BUSINESS_IDENTITY.grievanceOfficerName);
  const hasGrievanceEmail = isConfiguredValue(BUSINESS_IDENTITY.grievanceOfficerEmail);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[#C5A36A]/10 border border-[#C5A36A]/35 text-xs text-[#44403C] leading-relaxed space-y-2">
      <p className="font-semibold text-[#211715]">
        Operator &amp; Support Details — {BUSINESS_IDENTITY.brandName}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] sm:text-xs">
        {hasLegalName && (
          <p>
            <span className="font-semibold text-[#211715]">Legal Business Name:</span>{" "}
            {BUSINESS_IDENTITY.legalBusinessName}
          </p>
        )}
        {hasGstin && (
          <p>
            <span className="font-semibold text-[#211715]">GSTIN:</span>{" "}
            {BUSINESS_IDENTITY.gstin}
          </p>
        )}
        {hasAddress && (
          <p className="sm:col-span-2">
            <span className="font-semibold text-[#211715]">Registered Address:</span>{" "}
            {BUSINESS_IDENTITY.registeredAddress}
          </p>
        )}
        {hasPhone && (
          <p>
            <span className="font-semibold text-[#211715]">Phone / WhatsApp:</span>{" "}
            {BUSINESS_IDENTITY.phoneWhatsApp}
          </p>
        )}
        <p>
          <span className="font-semibold text-[#211715]">Support Email:</span>{" "}
          <a href={`mailto:${BUSINESS_IDENTITY.supportEmail}`} className="text-[#541D2B] font-semibold underline">
            {BUSINESS_IDENTITY.supportEmail}
          </a>
        </p>
        {(hasGrievanceName || hasGrievanceEmail) && (
          <p className="sm:col-span-2">
            <span className="font-semibold text-[#211715]">Grievance Officer:</span>{" "}
            {hasGrievanceName ? BUSINESS_IDENTITY.grievanceOfficerName : ""}
            {hasGrievanceName && hasGrievanceEmail ? " • " : ""}
            {hasGrievanceEmail && (
              <a href={`mailto:${BUSINESS_IDENTITY.grievanceOfficerEmail}`} className="text-[#541D2B] font-semibold underline">
                {BUSINESS_IDENTITY.grievanceOfficerEmail}
              </a>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

export function HostingTermBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl border border-[#E5D7C6] bg-[#FFFDF9] text-[#44403C] ${
        compact ? "px-3 py-2 text-[11px]" : "px-4 py-3 text-xs"
      } leading-relaxed`}
    >
      <p className="font-medium text-[#211715]">
        {CENTRAL_PRICING.hostingSummary} &middot;{" "}
        <a href="/faq#hosting-expiry" className="text-[#541D2B] font-semibold underline hover:text-[#3E131E]">
          What happens on expiry
        </a>
      </p>
      {!compact && (
        <p className="text-[11px] text-[#57534E] mt-1">
          Optional Custom Domain Add-on: +{formatINR(CENTRAL_PRICING.customDomainPrice)} ({CENTRAL_PRICING.gstNote}, 1st year mapping &amp; SSL included). {CENTRAL_PRICING.expiryPolicyShort}
        </p>
      )}
    </div>
  );
}
