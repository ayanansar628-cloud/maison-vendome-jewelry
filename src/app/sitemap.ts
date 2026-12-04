import type { MetadataRoute } from "next";
import { getEffectiveCatalogProducts, getEffectiveCategories, syncDbFromBlob } from "@/lib/db";

const BASE_URL = "https://bruin.co.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await Promise.race([
    syncDbFromBlob().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);

  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/story`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/track-order`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];

  const categories = getEffectiveCategories({ includeUnpublished: false });
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/shop?category=${encodeURIComponent(cat.slug)}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  const products = getEffectiveCatalogProducts({
    includeUnpublished: false,
    includeArchived: false,
  });
  const productRoutes: MetadataRoute.Sitemap = products.map((prod) => ({
    url: `${BASE_URL}/product/${encodeURIComponent(prod.slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
