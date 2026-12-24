import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/*": ["./data/db.json"],
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    const legacySlugs = [
      "vendome-royal-diamond-riviere",
      "empress-emerald-marquise-cascade",
      "etoile-solitaire-diamond-ring",
      "ceylon-royal-sapphire-halo",
      "imperial-chandelier-diamond-earrings",
      "sovereign-diamond-tennis-bracelet",
      "burmese-ruby-cushion-ring",
      "royal-diamond-bridal-parure",
      "aurora-diamond-bracelet",
      "lumiere-drop-earrings",
      "jardin-emerald-ring",
      "versailles-pearl-tiara",
      "elysian-diamond-solitaire-ring",
      "vendome-riviere-diamond-necklace",
      "imperial-emerald-royal-sautoir",
      "celestial-chandelier-diamond-earrings",
      "sovereign-ceylon-sapphire-ring",
      "aura-diamond-pave-gold-bangle",
    ];
    return legacySlugs.map((slug) => ({
      source: `/product/${slug}`,
      destination: "/shop",
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, max-age=0" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0, must-revalidate" },
        ],
      },
      {
        source: "/checkout",
        headers: [
          { key: "Cache-Control", value: "no-cache, must-revalidate" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
