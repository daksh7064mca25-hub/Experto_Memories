import Link from "next/link";
import { PublicHeader } from "@/components/navigation/PublicHeader";
import { LegalFooter } from "@/components/navigation/LegalFooter";
import { ArrowRight, Gift, Home, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#211715] font-sans">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-5 py-16 sm:py-24">
        <div className="max-w-lg w-full rounded-3xl bg-white border border-[#EAE3D9] shadow-xl shadow-[#541D2B]/5 p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#541D2B]/10 text-[#541D2B] border border-[#541D2B]/15 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Sparkles size={12} />
            <span>404 &bull; Page Not Found</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#211715] tracking-tight">
              This Chapter Wasn&rsquo;t Found
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              The gift link or page you&rsquo;re looking for may have moved, expired, or been mistyped. Explore our experiences or start crafting your own keepsake below.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-serif font-bold bg-[#FAF7F2] hover:bg-[#F3ECE1] text-[#211715] border border-[#EAE3D9] transition-colors"
            >
              <Home size={14} />
              <span>Home</span>
            </Link>

            <Link
              href="/gifts"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-serif font-bold bg-white hover:bg-rose-50 text-[#541D2B] border border-[#541D2B]/25 transition-colors"
            >
              <Gift size={14} />
              <span>Gifts</span>
            </Link>

            <Link
              href="/dashboard/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-serif font-bold bg-[#541D2B] hover:bg-[#3E131E] text-white shadow-md transition-colors"
            >
              <span>Create Yours</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </main>

      <LegalFooter />
    </div>
  );
}
