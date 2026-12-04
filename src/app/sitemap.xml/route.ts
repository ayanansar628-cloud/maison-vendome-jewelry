import { NextResponse } from "next/server";
import { getEffectiveCatalogProducts, getEffectiveCategories, syncDbFromBlob } from "@/lib/db";

const BASE_URL = "https://bruin.co.in";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  await Promise.race([
    syncDbFromBlob().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 800)),
  ]);

  const now = new Date().toISOString();

  const urls: Array<{ loc: string; changefreq: string; priority: string }> = [
    { loc: `${BASE_URL}/`, changefreq: "daily", priority: "1.0" },
    { loc: `${BASE_URL}/shop`, changefreq: "daily", priority: "0.9" },
    { loc: `${BASE_URL}/story`, changefreq: "monthly", priority: "0.6" },
    { loc: `${BASE_URL}/contact`, changefreq: "monthly", priority: "0.6" },
    { loc: `${BASE_URL}/track-order`, changefreq: "weekly", priority: "0.5" },
  ];

  const categories = getEffectiveCategories({ includeUnpublished: false });
  for (const cat of categories) {
    urls.push({
      loc: `${BASE_URL}/shop?category=${encodeURIComponent(cat.slug)}`,
      changefreq: "daily",
      priority: "0.85",
    });
  }

  const products = getEffectiveCatalogProducts({
    includeUnpublished: false,
    includeArchived: false,
  });
  for (const prod of products) {
    urls.push({
      loc: `${BASE_URL}/product/${encodeURIComponent(prod.slug)}`,
      changefreq: "weekly",
      priority: "0.8",
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
