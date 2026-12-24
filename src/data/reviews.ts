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
    id: "rev-bruin-1",
    author: "Ananya Kapoor",
    location: "Mumbai, India",
    verified: true,
    rating: 5,
    date: "December 18, 2026",
    title: "Crazy shine for ₹199 and zero green marks on fingers.",
    comment:
      "Ordered two statement rings from BRUIN and wore them all week in Mumbai humidity. Looks super clean with oversized tees and came neatly packed in a box and pouch.",
    productName: "Barbed Thorn Steel Band Ring",
    productSlug: "barbed-thorn-steel-band-ring",
    posterSrc: "/images/bruin-products/ring-01.jpg",
    image: "/images/bruin-products/ring-01.jpg",
    helpfulCount: 54,
    status: "approved",
  },
  {
    id: "rev-bruin-2",
    author: "Rohan Verma",
    location: "New Delhi, India",
    verified: true,
    rating: 5,
    date: "December 15, 2026",
    title: "Clean everyday steel chain weight without breaking the bank.",
    comment:
      "Picked up a pendant chain and cuff bracelet under ₹500 total. Delivery via Partial COD took 3 days to Delhi and the clasp quality feels super solid.",
    productName: "Midnight Cross Pendant Chain",
    productSlug: "midnight-cross-pendant-chain",
    posterSrc: "/images/bruin-products/ring-02.jpg",
    image: "/images/bruin-products/ring-02.jpg",
    helpfulCount: 48,
    status: "approved",
  },
  {
    id: "rev-bruin-3",
    author: "Meera Nair",
    location: "Bengaluru, India",
    verified: true,
    rating: 5,
    date: "December 12, 2026",
    title: "Minimal layered necklace & studs — super light for office & dinners.",
    comment:
      "Love how budget-friendly the artificial pieces are while still looking stylish. No tarnishing even after travel, and the BRUIN pouch keeps it safe in my bag.",
    productName: "Layered Pearl & Crystal Drop Chain",
    productSlug: "layered-pearl-crystal-drop-chain",
    image: "/images/bruin-products/ring-03.jpg",
    helpfulCount: 39,
    status: "approved",
  },
  {
    id: "rev-bruin-4",
    author: "Kabir Malhotra",
    location: "Chandigarh, India",
    verified: true,
    rating: 5,
    date: "December 10, 2026",
    title: "Bold streetwear aesthetic at an honest price.",
    comment:
      "Been looking for anti-tarnish streetwear rings in India that don't cost a fortune. Stacked three adjustable rings and all of them fit comfortably.",
    productName: "Sovereign Signet Band",
    productSlug: "sovereign-signet-band",
    image: "/images/bruin-products/ring-04.jpg",
    helpfulCount: 31,
    status: "approved",
  },
  {
    id: "rev-bruin-5",
    author: "Priya Sharma",
    location: "Jaipur, India",
    verified: true,
    rating: 5,
    date: "December 06, 2026",
    title: "Super cute ear cuffs & bracelet for daily styling.",
    comment:
      "My go-to for quick gifting. Even normal orders come nicely boxed with a chain pouch so it feels complete right out of the parcel.",
    productName: "Crystal Bow Drop Earrings",
    productSlug: "crystal-bow-drop-earrings",
    image: "/images/bruin-products/ring-05.jpg",
    helpfulCount: 24,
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
