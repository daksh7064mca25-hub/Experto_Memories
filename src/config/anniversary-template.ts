import { WebsiteProjectData, WebsiteSectionData } from "@/types/website";
import { getAnniversaryMilestoneStats } from "@/lib/evergreen-dates";

const DEFAULT_ANNIV_STATS = getAnniversaryMilestoneStats("October 14, 2021");

export function stripSectionNumberPrefix(title?: string): string {
  if (!title) return "";
  return title.replace(/^\s*\d+\.\s+/, "").trim();
}

export function cleanSectionTitle(title?: string, type?: string): string {
  const stripped = stripSectionNumberPrefix(title);
  if (stripped) return stripped;
  if (!type) return "Untitled Section";
  return type
    .replace(/^wedding_|^birthday_|^love_|^anniversary_|^apology_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Returns the 1-based visible position among enabled sections so disabled/hidden
 * sections do not create confusing numbering gaps. Returns null if disabled.
 */
export function getSequentialVisibleIndex(
  sections: WebsiteSectionData[],
  sectionId: string
): number | null {
  let visibleCount = 0;
  for (const sec of sections) {
    if (sec.enabled === false) {
      if (sec.id === sectionId) return null;
      continue;
    }
    visibleCount += 1;
    if (sec.id === sectionId) {
      return visibleCount;
    }
  }
  return null;
}

export const DEFAULT_ANNIVERSARY_SECTIONS: WebsiteSectionData[] = [
  {
    id: "anniv-sec-envelope",
    type: "anniversary_envelope",
    title: "Wax Seal Envelope Opening",
    enabled: true,
    order: 0,
    config: {
      headline: "A Celebration of Our Love",
      teaserText: "Every love story is beautiful, but ours is my absolute favorite.",
      buttonText: "Open Your Surprise",
      waxSealInitial: "❤️",
      allowSkip: true,
    },
  },
  {
    id: "anniv-sec-intro",
    type: "anniversary_intro",
    title: "Romantic Welcome",
    enabled: true,
    order: 1,
    config: {
      headline: "Happy Anniversary, My Love!",
      subheadline: "An intimate interactive journey celebrating every heartbeat, quiet moment, and chapter we've written together.",
      buttonText: "Begin Our Story ❤️",
      coupleNames: "Sophia & Lucas",
      anniversaryDate: "October 14th",
      yearsTogetherText: DEFAULT_ANNIV_STATS.yearsLabel,
      couplePhotoUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
      personalMessage: "To the person who makes every ordinary day feel like the sweetest adventure.",
    },
  },
  {
    id: "anniv-sec-scratch",
    type: "anniversary_scratch",
    title: "Scratch-to-Reveal Memory",
    enabled: true,
    order: 2,
    config: {
      headline: "Our Favourite Memory",
      subtext: "Rub your finger or mouse over the card below to reveal our most special moment together.",
      coverTitle: "Scratch to Reveal ❤️",
      coverSubtitle: "Rub here to uncover our memory",
      photoUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1000&q=80",
      photoCaption: "The day that became my favorite chapter in our story.",
      secretMessage: "Every second with you is a memory I treasure forever.",
    },
  },
  {
    id: "anniv-sec-future-letter",
    type: "anniversary_future_letter",
    title: "Animated Love Letter",
    enabled: true,
    order: 3,
    config: {
      envelopeTeaser: "Tap the wax seal below to unfold my letter to you...",
      headline: "To My Forever Person",
      letterBody: [
        "As we celebrate where we are today, my heart is overflowing with gratitude for everything you are and excitement for everything that still awaits us.",
        "I picture the cozy home we'll continue building, the morning coffees on sunlit balconies, the spontaneous weekend getaways, and the quiet comfort of being by each other's side through every season of life.",
        "Thank you for being my anchor, my best friend, and my greatest adventure. I promise to keep dating you, cherishing you, and choosing you forever.",
      ],
      signoff: "Yours through all our tomorrows,",
      promises: [
        "I promise to always hold your hand when walking together.",
        "I promise to make you laugh when life gets too serious.",
        "I promise to never stop listening with an open heart.",
      ],
    },
  },
  {
    id: "anniv-sec-counter",
    type: "anniversary_counter",
    title: "Time Together Board",
    enabled: true,
    order: 4,
    config: {
      headline: "Our Time Together",
      subtext: "Counting every heartbeat, laugh, and quiet moment we've shared since the day our paths crossed.",
      relationshipStartDate: "October 14, 2021",
      nextAnniversaryDate: DEFAULT_ANNIV_STATS.nextAnniversaryDate,
      showSeconds: true,
      milestoneMessage: DEFAULT_ANNIV_STATS.milestoneMessage,
    },
  },
  {
    id: "anniv-sec-reasons",
    type: "anniversary_reasons",
    title: "Things I Love About You",
    enabled: true,
    order: 5,
    config: {
      headline: "Things I Love About You",
      subtext: "Tap each card to flip and reveal why my heart will always belong to you.",
      reasons: [
        {
          id: "r-1",
          title: "Your Infectious Smile",
          description: "The way your entire face lights up when you smile makes every ordinary day feel extraordinary.",
          emoji: "✨",
        },
        {
          id: "r-2",
          title: "How Safe You Make Me Feel",
          description: "In a chaotic and noisy world, being in your arms is the only place that feels like absolute peace.",
          emoji: "🏡",
        },
        {
          id: "r-3",
          title: "Your Gentle Kindness",
          description: "Watching how thoughtfully you treat people, animals, and everything you touch inspires me every day.",
          emoji: "🌸",
        },
        {
          id: "r-4",
          title: "The Quiet Moments",
          description: "Sunday mornings with coffee, holding hands on long drives, or simply watching you sleep peacefully.",
          emoji: "☕",
        },
        {
          id: "r-5",
          title: "You Are My Best Friend",
          description: "Before romance, before everything else, you are the first person I want to tell every piece of news.",
          emoji: "💍",
        },
        {
          id: "r-6",
          title: "How We Laugh Together",
          description: "Those uncontrollable belly laughs over private jokes that nobody else in the universe would ever understand.",
          emoji: "💫",
        },
      ],
    },
  },
  {
    id: "anniv-sec-spin-wheel",
    type: "anniversary_spin_wheel",
    title: "Anniversary Gift Wheel",
    enabled: true,
    order: 6,
    config: {
      headline: "The Anniversary Prize Wheel",
      subtext: "Whatever it lands on, I owe you! Give it a spin to claim your romantic treat.",
      options: [
        {
          id: "opt-1",
          label: "Candlelight Dinner",
          description: "A romantic dinner at your favorite restaurant — dessert and drinks on me!",
          color: "#6B2D38",
          icon: "🕯️",
        },
        {
          id: "opt-2",
          label: "Full Body Massage",
          description: "30 minutes of gentle relaxation and pampering whenever you want.",
          color: "#C46879",
          icon: "💆",
        },
        {
          id: "opt-3",
          label: "Weekend Getaway",
          description: "A spontaneous road trip or cozy cabin escape together for two.",
          color: "#8C3A49",
          icon: "🚗",
        },
        {
          id: "opt-4",
          label: "Breakfast in Bed",
          description: "Warm pancakes, fresh coffee, and sleeping in as late as you like.",
          color: "#E8B4B8",
          icon: "🥞",
        },
        {
          id: "opt-5",
          label: "Movie Night Choice",
          description: "You pick any movie, no objections! Plus homemade popcorn and sweet treats.",
          color: "#D89BA1",
          icon: "🎬",
        },
        {
          id: "opt-6",
          label: "One Free Wish",
          description: "Any wish you ask for, no questions asked! Valid forever.",
          color: "#4A1D25",
          icon: "✨",
        },
      ],
      footerNote: "Redeemable with unlimited hugs and smiles whenever you wish.",
    },
  },
  {
    id: "anniv-sec-soundtrack",
    type: "anniversary_soundtrack",
    title: "Songs That Remind Me of You",
    enabled: true,
    order: 7,
    config: {
      headline: "Songs That Remind Me of You",
      subtext: "Every love story has an anthem. This is the soundtrack that holds our memories.",
      songTitle: "Golden Acoustic Melody",
      artist: "Romantic Piano Strings",
      audioUrl: "https://cdn.freesound.org/previews/612/612095_11861866-lq.mp3",
      personalExplanation: "Every chord reminds me of slow dancing in the kitchen while dinner was simmering on the stove.",
      tracks: [
        {
          id: "track-1",
          title: "Golden Acoustic Melody",
          artist: "Romantic Piano Strings",
          audioUrl: "https://cdn.freesound.org/previews/612/612095_11861866-lq.mp3",
          albumArtUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80",
          spotifyUrl: "https://open.spotify.com",
          appleMusicUrl: "https://music.apple.com",
          youtubeUrl: "https://youtube.com",
          notes: "Our first kitchen slow dance track.",
        },
        {
          id: "track-2",
          title: "Forever in Starlight",
          artist: "Acoustic Sunset Ensemble",
          albumArtUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=300&q=80",
          spotifyUrl: "https://open.spotify.com",
          youtubeUrl: "https://youtube.com",
          notes: "The song playing when you said 'I love you'.",
        },
        {
          id: "track-3",
          title: "Sunday Morning Rain",
          artist: "Coffee & Vinyl Duo",
          albumArtUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
          spotifyUrl: "https://open.spotify.com",
          notes: "Lazy Sunday mornings with coffee and nowhere to rush to.",
        },
      ],
    },
  },
  {
    id: "anniv-sec-gallery",
    type: "anniversary_gallery",
    title: "3D Photo Carousel",
    enabled: true,
    order: 8,
    config: {
      headline: "My Favourite Photos of Us",
      subtext: "Swipe through the moments that make my heart skip a beat every single time.",
      photos: [
        {
          id: "p-1",
          url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80",
          caption: "Rainy afternoon coffee talks where hours slipped by like minutes.",
          date: "October 2021",
        },
        {
          id: "p-2",
          url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=80",
          caption: "Our first sunset walk under the glowing city lights.",
          date: "December 2021",
        },
        {
          id: "p-3",
          url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80",
          caption: "Mountain summit road trip — joy in our hearts and adventure ahead.",
          date: "July 2022",
        },
        {
          id: "p-4",
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
          caption: "Seaside weekend getaway walking barefoot along the quiet shore.",
          date: "August 2023",
        },
        {
          id: "p-5",
          url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
          caption: "Our anniversary dinner celebrating another chapter of loving you.",
          date: "October 2024",
        },
      ],
    },
  },
  {
    id: "anniv-sec-moon",
    type: "anniversary_moon",
    title: "Moon on the Day We Met",
    enabled: true,
    order: 9,
    config: {
      headline: "The Moon on the Day We Met",
      subtext: "The exact astronomical phase of the moon shining above the night our story began.",
      meetingDate: "October 14, 2021",
      location: "Corner Coffee Roasters in the rain",
      personalMessage: "Under this exact sky, the universe aligned and brought you into my life. Every time I look up at the moon, I remember that we are always under the same sky.",
    },
  },
  {
    id: "anniv-sec-finale",
    type: "anniversary_finale",
    title: "Final Celebration",
    enabled: true,
    order: 10,
    config: {
      headline: "Happy Anniversary, My Love!",
      finalMessage:
        "Every single day with you proves that true love isn't just found — it is created, treasured, and chosen every morning.",
      anniversaryDate: "October 14th",
      finalPhotoUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
      questionText: "Ready for another beautiful lifetime with me?",
      acceptButtonText: "Yes, Forever & Always 💍",
      celebrationTitle: "To Us, Today and Always! 🥂",
      celebrationMessage:
        "Thank you for making our story the most magical adventure of my life. I love you more than words could ever tell.",
    },
  },
];

export const createDefaultAnniversaryProject = (
  slug: string,
  partner1Name: string = "Sophia",
  partner2Name: string = "Lucas"
): WebsiteProjectData => ({
  slug,
  title: `Our Forever Story — ${partner1Name} & ${partner2Name}`,
  recipientName: partner1Name,
  senderName: partner2Name,
  occasionType: "anniversary",
  partner1Name,
  partner2Name,
  anniversaryDate: "October 14th",
  relationshipStartDate: "October 14, 2021",
  yearsTogether: DEFAULT_ANNIV_STATS.completedYears,
  theme: "pink-paradise",
  sections: JSON.parse(JSON.stringify(DEFAULT_ANNIVERSARY_SECTIONS)),
  audioSettings: {
    enabled: true,
    backgroundMusicUrl:
      "https://cdn.freesound.org/previews/612/612095_11861866-lq.mp3",
    title: "Golden Acoustic Melody",
    artist: "Romantic Piano Strings",
    autoplay: false,
  },
  status: "draft",
  createdAt: new Date(),
  updatedAt: new Date(),
  publishedAt: new Date(),
});
