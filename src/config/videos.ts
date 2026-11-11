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
    title: "Maison Vendôme Campaign Film",
    src: "/assets/videos/hero-jewellery.mp4",
    mobileSrc: "/videos/hero-campaign-mobile.mp4",
    webmSrc: "/videos/hero-campaign.webm",
    poster: "/assets/videos/posters/hero-jewellery-poster.jpg",
    mobilePoster: "/videos/posters/hero-poster-mobile.jpg",
    description: "Full-screen cinematic campaign presentation at Place Vendôme.",
  },
  macro: {
    id: "diamond-macro",
    title: "Macro Gemological Inspection",
    src: "/assets/videos/diamond-macro.mp4",
    poster: "/assets/videos/posters/diamond-macro-poster.jpg",
    description: "Extreme close-up of light dispersion and diamond pavilion facets.",
  },
  lifestyle: {
    id: "lifestyle-model",
    title: "Haute Joaillerie Portée",
    src: "/assets/videos/lifestyle-model.mp4",
    poster: "/assets/videos/posters/lifestyle-model-poster.jpg",
    description: "Jewellery worn in motion, catching ambient ballroom light.",
  },
  collection: {
    id: "collection-showcase",
    title: "Atelier Savoir-Faire Film",
    src: "/assets/videos/collection-showcase.mp4",
    poster: "/assets/videos/posters/collection-showcase-poster.jpg",
    description: "Master joailliers micro-setting diamonds under magnification.",
  },
  diamondLight: {
    id: "diamond-light",
    title: "Prismatic Light Dispersion",
    src: "/videos/diamond-light.mp4",
    poster: "/videos/posters/diamond-poster.jpg",
    description: "Full prismatic scintillation of certified D-Flawless diamonds.",
  },
};

