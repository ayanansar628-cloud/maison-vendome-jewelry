export interface VideoSlot {
  id: string;
  title: string;
  src: string;
  mobileSrc?: string;
  webmSrc?: string;
  poster: string;
  mobilePoster?: string;
  aspectRatio?: string;
  description: string;
}

export const VIDEO_CONFIG: Record<
  "hero" | "macro" | "lifestyle" | "collection" | "diamondLight",
  VideoSlot
> = {
  hero: {
    id: "hero-campaign",
    title: "BRUIN Campaign Film",
    src: "/assets/videos/hero-jewellery.mp4",
    mobileSrc: "/videos/hero-campaign-mobile.mp4",
    webmSrc: "/videos/hero-campaign.webm",
    poster: "/assets/videos/posters/hero-jewellery-poster.jpg",
    mobilePoster: "/videos/posters/hero-poster-mobile.jpg",
    description: "Full-screen BRUIN campaign showcase.",
  },
  macro: {
    id: "diamond-macro",
    title: "Detail & Finish Inspection",
    src: "/assets/videos/diamond-macro.mp4",
    poster: "/assets/videos/posters/diamond-macro-poster.jpg",
    description: "Close-up look at anti-tarnish finish and faceted cubic zirconia sparkle.",
  },
  lifestyle: {
    id: "lifestyle-model",
    title: "BRUIN Worn Everyday",
    src: "/assets/videos/lifestyle-model.mp4",
    poster: "/assets/videos/posters/lifestyle-model-poster.jpg",
    description: "Chains, rings, and pendants styled in motion.",
  },
  collection: {
    id: "collection-showcase",
    title: "BRUIN Design Film",
    src: "/assets/videos/collection-showcase.mp4",
    poster: "/assets/videos/posters/collection-showcase-poster.jpg",
    description: "Closer look at sculpted steel hardware and surface finishes.",
  },
  diamondLight: {
    id: "diamond-light",
    title: "Crystal Reflection Showcase",
    src: "/videos/diamond-light.mp4",
    poster: "/videos/posters/diamond-poster.jpg",
    description: "Crisp reflection across mirror-chrome and crystal facets.",
  },
};

