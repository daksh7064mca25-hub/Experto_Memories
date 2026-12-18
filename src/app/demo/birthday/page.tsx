import { Metadata, Viewport } from "next";
import { BirthdayRenderer } from "@/components/birthday/BirthdayRenderer";
import { createRelationshipBirthdayProject } from "@/config/birthday-template";
import { DemoBottomCtaBar } from "@/components/navigation/DemoBottomCtaBar";
import Link from "next/link";
import { ArrowLeft, Sparkles, Gift } from "lucide-react";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Live Interactive Birthday Website Demo | ExpertoMemories",
  description:
    "Explore interactive Birthday demos for ExpertoMemories. Celebrate Mom, Dad, Best Friends, Kids, or Milestones with candle blowouts, scrapbook memories, and celebration games.",
  openGraph: {
    title: "The Birthday Wonderland — Interactive Sample | ExpertoMemories",
    description: "An interactive digital celebration made exclusively for birthdays.",
    type: "website",
  },
};

interface BirthdayDemoProps {
  searchParams?: Promise<{ for?: string }>;
}

export default async function BirthdayDemoPage({ searchParams }: BirthdayDemoProps) {
  const params = await searchParams;
  const rel = (params?.for || "general").toLowerCase();

  let recipientName = "Ananya";
  let senderName = "Rohan & Family";
  let age = 25;

  if (rel === "mother" || rel === "mom") {
    recipientName = "Mom";
    senderName = "With All Our Love";
    age = 52;
  } else if (rel === "father" || rel === "dad") {
    recipientName = "Dad";
    senderName = "With Immense Respect";
    age = 56;
  } else if (rel === "best-friend" || rel === "friend") {
    recipientName = "Tara";
    senderName = "Sameer (Your Bestie)";
    age = 24;
  } else if (rel === "kids" || rel === "kid") {
    recipientName = "Aarav";
    senderName = "Mom & Dad";
    age = 7;
  }

  const project = {
    ...createRelationshipBirthdayProject("demo-birthday", recipientName, senderName, rel, age),
    _id: `demo-project-birthday-${rel}`,
    status: "published" as const,
  };

  return (
    <div data-demo-page="true" className="relative min-h-screen flex flex-col pb-20 sm:pb-0">
      {/* Non-Overflowing Sticky Header Bar */}
      <aside
        aria-label="Birthday Demo Navigation"
        className="sticky top-0 inset-x-0 z-50 bg-[#1C1917]/95 backdrop-blur-md border-b border-white/15 px-3 sm:px-4 py-2.5 shadow-md"
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href="/birthdays"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-serif font-bold bg-white text-stone-900 shadow-sm hover:bg-stone-100 transition-all shrink-0"
              >
                <ArrowLeft size={13} />
                <span>All Birthdays</span>
              </Link>
              <span className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold bg-amber-500 text-stone-950 shadow-sm shrink-0">
                <Sparkles size={11} />
                <span>Interactive Sample</span>
              </span>
            </div>

            <Link
              href={`/dashboard/create?occasion=birthday&relationship=${rel}`}
              className="sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-serif font-bold bg-rose-500 text-white shadow-sm shrink-0"
            >
              <Gift size={11} />
              <span>Customize</span>
            </Link>
          </div>

          {/* Relationship switch pills (scroll-snap safe within mobile viewport) */}
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-full border border-white/15 overflow-x-auto scrollbar-none max-w-full">
            <Link
              href="/demo/birthday"
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition shrink-0 ${
                rel === "general"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              Wonderland
            </Link>
            <Link
              href="/demo/birthday?for=mother"
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition shrink-0 ${
                rel === "mother"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              For Mom
            </Link>
            <Link
              href="/demo/birthday?for=father"
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition shrink-0 ${
                rel === "father"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              For Dad
            </Link>
            <Link
              href="/demo/birthday?for=best-friend"
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition shrink-0 ${
                rel === "best-friend"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              Best Friend
            </Link>
            <Link
              href="/demo/birthday?for=kids"
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-serif font-semibold whitespace-nowrap transition shrink-0 ${
                rel === "kids"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              Kids
            </Link>
          </div>
        </div>
      </aside>

      <DemoBottomCtaBar
        occasion="birthday"
        href={`/dashboard/create?occasion=birthday&relationship=${rel}`}
        label="Customize Birthday"
        tone="rose"
      />

      <BirthdayRenderer project={project} previewMode={false} />
    </div>
  );
}
