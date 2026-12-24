import type { Metadata } from "next";
import bruinCatalog from "@/data/bruinCatalog.json";
import { Product } from "@/types";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop All Affordable Artificial Jewellery | BRUIN India",
  description:
    "Browse 130+ stylish, affordable anti-tarnish artificial & fashion jewellery drops by BRUIN — rings, pendant chains, bracelets, ear accessories, keychains, and eyewear from ₹99 to ₹499 across India.",
  alternates: {
    canonical: "https://bruin.co.in/shop",
  },
};

export default function ShopPage() {
  const products = (bruinCatalog as unknown as Product[]).filter(
    (p) => p.published !== false && !p.archived
  );

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BRUIN Affordable Artificial & Fashion Jewellery Catalogue",
    description:
      "Stylish, budget-friendly anti-tarnish rings, chains, pendants, bracelets, ear drops, and everyday accessories priced from ₹99 to ₹499.",
    numberOfItems: products.length,
    itemListElement: products.slice(0, 60).map((product, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://bruin.co.in/product/${product.slug}`,
      name: product.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <ShopClient />
    </>
  );
}
