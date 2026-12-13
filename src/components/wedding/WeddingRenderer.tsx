"use client";

import React, { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { WebsiteProjectData, WeddingSectionType } from "@/types/website";
import { getWeddingTheme } from "./weddingThemes";
import { WeddingOpeningSection } from "./sections/WeddingOpeningSection";
import { WeddingCoupleSection } from "./sections/WeddingCoupleSection";
import { WeddingCountdownSection } from "./sections/WeddingCountdownSection";
import { WeddingEventsSection } from "./sections/WeddingEventsSection";
import { WeddingStorySection } from "./sections/WeddingStorySection";
import { WeddingGallerySection } from "./sections/WeddingGallerySection";
import { WeddingRSVPSection } from "./sections/WeddingRSVPSection";
import { WeddingTravelSection } from "./sections/WeddingTravelSection";
import { WeddingRegistrySection } from "./sections/WeddingRegistrySection";
import { WeddingWishesSection } from "./sections/WeddingWishesSection";
import { ExpertoMemoriesBrandSignature } from "@/components/common/ExpertoMemoriesBrandSignature";
import { Volume2, VolumeX, Music, Sparkles } from "lucide-react";

const WeddingExperienceLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] text-[#541D2B] font-serif text-sm">
    Preparing Wedding Experience...
  </div>
);

const HinduWeddingExperience = dynamic(
  () => import("./HinduWeddingExperience").then((m) => m.HinduWeddingExperience),
  { loading: WeddingExperienceLoader }
);

const RoyalIndianWeddingExperience = dynamic(
  () => import("./RoyalIndianWeddingExperience").then((m) => m.RoyalIndianWeddingExperience),
  { loading: WeddingExperienceLoader }
);

const LuxuryWeddingExperience = dynamic(
  () => import("./LuxuryWeddingExperience").then((m) => m.LuxuryWeddingExperience),
  { loading: WeddingExperienceLoader }
);

const PunjabiWeddingExperience = dynamic(
  () => import("./PunjabiWeddingExperience").then((m) => m.PunjabiWeddingExperience),
  { loading: WeddingExperienceLoader }
);

const DestinationWeddingExperience = dynamic(
  () => import("./destination/DestinationWeddingExperience").then((m) => m.DestinationWeddingExperience),
  { loading: WeddingExperienceLoader }
);

interface Props {
  project: WebsiteProjectData;
  previewMode?: boolean;
}

export const WeddingRenderer: React.FC<Props> = ({ project, previewMode = false }) => {
  // Isolate the Hindu Temple & Mandap Experience exclusively to the traditional Hindu template
  const isHinduTemplate =
    project.weddingDetails?.collection === "traditional-hindu" ||
    project.templateId === "template-wedding-traditional-hindu" ||
    project.templateId?.includes("traditional-hindu") ||
    project.subcategoryId?.includes("traditional-hindu") ||
    (project.theme as string) === "traditional-hindu";

  if (isHinduTemplate) {
    return <HinduWeddingExperience project={project} previewMode={previewMode} />;
  }

  // Isolate the Royal Indian Palace Wedding Experience
  const isRoyalIndianTemplate =
    project.weddingDetails?.collection === "royal-indian" ||
    project.templateId === "template-wedding-royal-indian" ||
    project.templateId?.includes("royal-indian") ||
    project.subcategoryId?.includes("royal-indian") ||
    (project.theme as string) === "royal-indian" ||
    (!project.weddingDetails?.collection &&
      !project.templateId?.includes("punjabi") &&
      !project.templateId?.includes("sikh") &&
      !project.templateId?.includes("muslim") &&
      !project.templateId?.includes("christian") &&
      !project.templateId?.includes("minimal") &&
      !project.templateId?.includes("floral") &&
      !project.templateId?.includes("destination") &&
      !project.templateId?.includes("contemporary") &&
      !project.templateId?.includes("luxury"));

  if (isRoyalIndianTemplate) {
    return <RoyalIndianWeddingExperience project={project} previewMode={previewMode} />;
  }

  // Isolate the Luxury Haute Couture Wedding Experience
  const isLuxuryWeddingTemplate =
    project.weddingDetails?.collection === "luxury-wedding" ||
    project.weddingDetails?.collection === "luxury" ||
    project.templateId === "template-wedding-luxury" ||
    project.templateId?.includes("luxury-wedding") ||
    project.subcategoryId?.includes("luxury-wedding");

  if (isLuxuryWeddingTemplate) {
    return <LuxuryWeddingExperience project={project} previewMode={previewMode} />;
  }

  // Isolate the Authentic Punjabi Wedding Celebration Experience
  const isPunjabiTemplate =
    project.weddingDetails?.collection === "punjabi" ||
    project.weddingDetails?.collection === "sikh" ||
    project.templateId === "template-wedding-punjabi" ||
    project.templateId === "template-wedding-sikh" ||
    project.templateId?.includes("punjabi") ||
    project.templateId?.includes("sikh") ||
    project.subcategoryId?.includes("punjabi") ||
    project.subcategoryId?.includes("sikh") ||
    (project.theme as string) === "punjabi" ||
    (project.theme as string) === "sikh";

  if (isPunjabiTemplate) {
    return <PunjabiWeddingExperience project={project} previewMode={previewMode} />;
  }

  // Isolate the Luxury Destination Wedding Experience
  const isDestinationTemplate =
    project.weddingDetails?.collection === "luxury-destination" ||
    project.weddingDetails?.collection === "destination" ||
    project.templateId === "template-wedding-luxury-destination" ||
    project.templateId === "template-wedding-destination" ||
    project.templateId?.includes("destination") ||
    project.subcategoryId?.includes("destination") ||
    (project.theme as string) === "coastal-azure" ||
    (project.theme as string) === "luxury-destination";

  if (isDestinationTemplate) {
    return <DestinationWeddingExperience project={project} previewMode={previewMode} />;
  }

  return <FallbackWeddingExperience project={project} previewMode={previewMode} />;
};

const FallbackWeddingExperience: React.FC<Props> = ({ project, previewMode = false }) => {
  const theme = getWeddingTheme(project.theme);
  const [invitationOpened, setInvitationOpened] = useState(previewMode);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Find enabled sections by type
  const sections = project.sections || [];
  const getSection = (type: WeddingSectionType) =>
    sections.find((s) => s.type === type && s.enabled !== false);

  const openingSection = getSection("wedding_opening");
  const coupleSection = getSection("wedding_couple");
  const countdownSection = getSection("wedding_countdown");
  const eventsSection = getSection("wedding_events");
  const storySection = getSection("wedding_story");
  const gallerySection = getSection("wedding_gallery");
  const soundtrackSection = getSection("wedding_soundtrack");
  const rsvpSection = getSection("wedding_rsvp");
  const travelSection = getSection("wedding_travel");
  const registrySection = getSection("wedding_registry");
  const wishesSection = getSection("wedding_wishes");

  const musicUrl =
    soundtrackSection?.config?.audioUrl ||
    project.audioSettings?.backgroundMusicUrl ||
    "/audio/wedding-shehnai.mp3";

  const handleOpenInvitation = () => {
    setInvitationOpened(true);
    // Attempt audio playback on user gesture
    if (audioRef.current && project.audioSettings?.enabled !== false) {
      audioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {
          // Autoplay policy prevented playback, keep muted
        });
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {});
    }
  };

  return (
    <div className={`min-h-screen text-stone-100 selection:bg-[#D4AF37] selection:text-[#2E0B14] font-sans relative ${theme.bgGradient}`}>
      {/* Background Audio */}
      {project.audioSettings?.enabled !== false && musicUrl && (
        <audio ref={audioRef} src={musicUrl} loop preload="none" />
      )}

      {/* Floating Royal Music Control */}
      {invitationOpened && (
        <button
          onClick={toggleMusic}
          className={`fixed bottom-6 right-6 z-40 p-3.5 rounded-full border shadow-2xl backdrop-blur-md transition-all duration-300 transform hover:scale-110 active:scale-95 cursor-pointer ${
            isPlayingMusic
              ? "bg-[#D4AF37] text-[#2E0B14] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.5)]"
              : "bg-black/60 text-[#D4AF37] border-[#D4AF37]/50"
          }`}
          aria-label={isPlayingMusic ? "Pause background music" : "Play wedding music"}
          title={isPlayingMusic ? "Mute Royal Soundtrack" : "Play Royal Soundtrack"}
        >
          {isPlayingMusic ? <Volume2 size={20} className="animate-pulse" /> : <VolumeX size={20} />}
        </button>
      )}

      {/* 1. ROYAL OPENING CEREMONY (PALACE DOORS) */}
      {openingSection && (
        <WeddingOpeningSection
          config={openingSection.config as any}
          theme={theme}
          onOpenInvitation={handleOpenInvitation}
          isOpen={invitationOpened}
        />
      )}

      {/* 2. REVEALED INVITATION CONTENT */}
      {invitationOpened && (
        <main className="relative z-10 transition-opacity duration-1000 ease-in-out opacity-100">
          {/* Subtle Royal Damask Overlay */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:24px_24px]" />

          {/* 1. Couple Introduction Section */}
          {coupleSection && (
            <WeddingCoupleSection config={coupleSection.config as any} theme={theme} />
          )}

          {/* 2. Our Wedding Story Section */}
          {storySection && (
            <WeddingStorySection config={storySection.config as any} theme={theme} />
          )}

          {/* 3. Auspicious Countdown Section */}
          {countdownSection && (
            <WeddingCountdownSection config={countdownSection.config as any} theme={theme} />
          )}

          {/* 4. Wedding Events Section */}
          {eventsSection && (
            <WeddingEventsSection config={eventsSection.config as any} theme={theme} />
          )}

          {/* 5. Venue and Location Section */}
          {travelSection && (
            <WeddingTravelSection config={travelSection.config as any} theme={theme} />
          )}

          {/* 6. Couple Photo Gallery Section */}
          {gallerySection && (
            <WeddingGallerySection config={gallerySection.config as any} theme={theme} />
          )}

          {/* 7. Guest RSVP Section */}
          {rsvpSection && (
            <WeddingRSVPSection
              config={rsvpSection.config as any}
              theme={theme}
              events={eventsSection?.config?.events || []}
              projectSlug={project.slug}
              previewMode={previewMode}
            />
          )}

          {/* 8. Registry and Gifts Section */}
          {registrySection ? (
            <WeddingRegistrySection config={registrySection.config as any} theme={theme} />
          ) : (
            <WeddingRegistrySection theme={theme} />
          )}

          {/* 9. Thank-You Ending Section */}
          {wishesSection && (
            <WeddingWishesSection
              config={wishesSection.config as any}
              theme={theme}
              projectSlug={project.slug}
              coupleNames={project.recipientName}
            />
          )}

          {/* Official ExpertoMemories Brand Signature */}
          <ExpertoMemoriesBrandSignature
            occasionType="wedding"
            theme={project.theme}
            previewMode={previewMode}
          />
        </main>
      )}
    </div>
  );
};
