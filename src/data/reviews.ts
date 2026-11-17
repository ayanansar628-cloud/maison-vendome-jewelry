export interface Review {
  id: string;
  author: string;
  location: string;
  verified: boolean;
  rating: number; // 1 to 5
  date: string;
  title: string;
  comment: string;
  productName: string;
  productSlug: string;
  image?: string;
  videoSrc?: string;
  posterSrc?: string;
  helpfulCount: number;
  status: "approved" | "pending";
}

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev-video-solitaire",
    author: "Ananya Kapoor",
    location: "Mumbai, India",
    verified: true,
    rating: 5,
    date: "February 16, 2026",
    title: "The 58-facet scintillation under natural sunlight is unreal. 100% heirloom grade.",
    comment:
      "Ordered the 5.20ct L'Étoile Solitaire for our 10th anniversary. The armored courier delivery arrived on time in Mumbai. The sparkle is unlike any commercial diamond—pure liquid fire.",
    productName: "L'Étoile Solitaire 5.20ct Diamond Ring",
    productSlug: "etoile-solitaire-diamond-ring",
    videoSrc: "/videos/model-solitaire-ring.mp4",
    posterSrc: "/images/products/ring-001-front.jpg",
    helpfulCount: 54,
    status: "approved",
  },
  {
    id: "rev-video-riviere",
    author: "Camille Laurent",
    location: "Paris, France",
    verified: true,
    rating: 5,
    date: "February 15, 2026",
    title: "Wore the Royal Rivière to our Parisian gala. It feels like wearing liquid diamond light.",
    comment:
      "The graduation of diamonds from center to clasp is mathematically perfect. It sits completely flat on the collarbone without twisting. Exceptional Place Vendôme craftsmanship.",
    productName: "The Vendôme Royal Rivière Necklace",
    productSlug: "vendome-royal-diamond-riviere",
    videoSrc: "/videos/model-necklace-riviere.mp4",
    posterSrc: "/images/products/necklace-001-front.jpg",
    helpfulCount: 48,
    status: "approved",
  },
  {
    id: "rev-video-emerald",
    author: "Aarav & Meera Singhania",
    location: "New Delhi, India",
    verified: true,
    rating: 5,
    date: "February 12, 2026",
    title: "The Muzo emerald has that velvety forest hue you only read about in gemology journals.",
    comment:
      "Untreated Colombian emeralds of this saturation are virtually impossible to acquire. The marquise diamond halo gives it a monumental royal presence.",
    productName: "The Empress Emerald & Diamond Cascade",
    productSlug: "empress-emerald-marquise-cascade",
    videoSrc: "/videos/model-emerald-cascade.mp4",
    posterSrc: "/images/products/necklace-002-front.jpg",
    helpfulCount: 62,
    status: "approved",
  },
  {
    id: "rev-video-earrings",
    author: "Sophia Turner",
    location: "London, UK",
    verified: true,
    rating: 5,
    date: "February 10, 2026",
    title: "Incredible movement and brilliance. Surprisingly lightweight for 12 carats of diamonds.",
    comment:
      "The chandelier drop catches every angle of candlelight. Received continuous compliments all evening. The packaging and GIA dossier are museum-grade.",
    productName: "The Empress Emerald & Diamond Cascade",
    productSlug: "empress-emerald-marquise-cascade",
    videoSrc: "/videos/model-earrings-chandelier.mp4",
    posterSrc: "/images/products/earrings-cascade-1.jpg",
    helpfulCount: 39,
    status: "approved",
  },
  {
    id: "rev-1",
    author: "Éléonore de Montmirail",
    location: "Paris, France",
    verified: true,
    rating: 5,
    date: "February 14, 2026",
    title: "An Incomparable Masterpiece of French Goldsmithing",
    comment:
      "Commissioned for our 20th anniversary gala at the Palais Garnier. The fire of the center stone under chandelier light is breathtaking. The platinum setting possesses a delicate weight that contours flawlessly to the collarbone. Truly deserving of the Place Vendôme heritage.",
    productName: "Vendôme Rivière Diamond Necklace",
    productSlug: "vendome-riviere-diamond-necklace",
    image: "/images/products/necklace-1.jpg",
    helpfulCount: 42,
    status: "approved",
  },
  {
    id: "rev-2",
    author: "Lord Julian Sterling",
    location: "Mayfair, London",
    verified: true,
    rating: 5,
    date: "January 28, 2026",
    title: "The Muzo Green is Hypnotic and Truly Unmatched",
    comment:
      "Acquiring high jewellery online requires immense trust. Maison Vendôme exceeded every expectation. The hand-delivery by armed courier in a custom leather case, accompanied by full GIA and Swiss Gemmological Institute dossiers, was impeccable.",
    productName: "Imperial Emerald Royal Sautoir",
    productSlug: "imperial-emerald-royal-sautoir",
    image: "/images/products/necklace-2.jpg",
    helpfulCount: 38,
    status: "approved",
  },
  {
    id: "rev-3",
    author: "Aria Chen",
    location: "Geneva, Switzerland",
    verified: true,
    rating: 5,
    date: "January 12, 2026",
    title: "The Ultimate Engagement Solitaire",
    comment:
      "The cathedral claw mount elevates the diamond in such a way that it captures light from all 360 degrees. Everyone at our engagement dinner could not stop staring at the refraction. The micro-pavé band is silky smooth.",
    productName: "Elysian Diamond Solitaire Ring",
    productSlug: "elysian-diamond-solitaire-ring",
    image: "/images/products/ring-1.jpg",
    helpfulCount: 29,
    status: "approved",
  },
  {
    id: "rev-4",
    author: "Maximilian von Bern",
    location: "Zurich, Switzerland",
    verified: true,
    rating: 5,
    date: "December 22, 2025",
    title: "Articulated Elegance of the Highest Order",
    comment:
      "The engineering of the concealed clasp is genius. It sits completely flush without catching fine cashmere or silk. The D-Flawless diamonds remain in absolute alignment during movement.",
    productName: "Sovereign Diamond Tennis Bracelet",
    productSlug: "sovereign-diamond-tennis-bracelet",
    image: "/images/products/bracelet-1.jpg",
    helpfulCount: 19,
    status: "approved",
  },
  {
    id: "rev-5",
    author: "Countess Sofia Romanova",
    location: "Vienna, Austria",
    verified: true,
    rating: 5,
    date: "November 30, 2025",
    title: "Luminous Cascades of Liquid Diamond",
    comment:
      "Worn for the Vienna Philharmonic Ball. The articulation between each pear-cut drop allows them to dance with the slightest head movement. The earlobes felt zero strain despite the impressive carat weight.",
    productName: "Celestial Chandelier Diamond Earrings",
    productSlug: "celestial-chandelier-diamond-earrings",
    image: "/images/products/earrings-1.jpg",
    helpfulCount: 24,
    status: "approved",
  },
  {
    id: "rev-6",
    author: "Dr. Marcus Vance",
    location: "New York, USA",
    verified: true,
    rating: 4,
    date: "November 14, 2025",
    title: "Remarkable Gemstone Quality, Bespoke Sizing Took Patience",
    comment:
      "The unheated Ceylon sapphire has an ethereal velvety blue saturation that pictures cannot fully convey. Custom sizing to my wife's exact knuckle size added 10 days to courier dispatch, but the concierge kept me informed daily.",
    productName: "Sovereign Ceylon Sapphire Ring",
    productSlug: "sovereign-ceylon-sapphire-ring",
    image: "/images/products/ring-2.jpg",
    helpfulCount: 15,
    status: "approved",
  },
  {
    id: "rev-7",
    author: "Lady Vivienne Campbell",
    location: "Edinburgh, Scotland",
    verified: true,
    rating: 5,
    date: "October 19, 2025",
    title: "A Sculptural Heirloom for Generations",
    comment:
      "The 18K yellow gold feels like warm silk on the wrist. The hand-set pavé border provides a quiet sparkle that is opulent yet tasteful for daily wear. Outstanding craftsmanship.",
    productName: "Aura Diamond Pavé Gold Bangle",
    productSlug: "aura-diamond-pave-gold-bangle",
    image: "/images/products/bangle-1.jpg",
    helpfulCount: 12,
    status: "approved",
  },
];

export function getReviewsStats(reviews: Review[]) {
  const approved = reviews.filter((r) => r.status === "approved");
  const total = approved.length;
  if (total === 0) {
    return {
      average: 5.0,
      totalCount: 0,
      breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      percentages: { 5: 100, 4: 0, 3: 0, 2: 0, 1: 0 },
    };
  }

  const sum = approved.reduce((acc, r) => acc + r.rating, 0);
  const average = Number((sum / total).toFixed(1));

  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  approved.forEach((r) => {
    breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
  });

  const percentages: Record<number, number> = {
    5: Math.round(((breakdown[5] || 0) / total) * 100),
    4: Math.round(((breakdown[4] || 0) / total) * 100),
    3: Math.round(((breakdown[3] || 0) / total) * 100),
    2: Math.round(((breakdown[2] || 0) / total) * 100),
    1: Math.round(((breakdown[1] || 0) / total) * 100),
  };

  return { average, totalCount: total, breakdown, percentages };
}

