import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import bruinCatalog from "@/data/bruinCatalog.json";
import { getEffectiveCatalogProducts, syncDbFromBlob } from "@/lib/db";
import { Product } from "@/types";
import { ProductClientResolver } from "./ProductClientResolver";
import { Header } from "@/components/navigation/Header";

const LEGACY_DEMO_SLUGS = new Set([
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
]);

export function generateStaticParams() {
  return (bruinCatalog as unknown as Product[]).map((product) => ({
    slug: product.slug,
  }));
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

function findProductFast(slug: string): Product | undefined {
  const inCatalog = getEffectiveCatalogProducts({ includeUnpublished: false, includeArchived: false });
  return (
    inCatalog.find((p) => p.slug === slug || p.id === slug) ||
    (bruinCatalog as unknown as Product[]).find((p) => p.slug === slug || p.id === slug)
  );
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const fastMatch = findProductFast(slug);
  if (!fastMatch) {
    await syncDbFromBlob().catch(() => {});
  }
  const product = fastMatch || findProductFast(slug);
  if (!product) return { title: "BRUIN | Stylish Artificial Jewellery India" };

  const inrPrice = Math.round(product.price * 86.5);

  return {
    title: `${product.name} (₹${inrPrice}) | BRUIN Artificial Jewellery`,
    description: `${product.shortDescription} Affordable anti-tarnish fashion jewellery starting at ₹99 on BRUIN India.`,
    alternates: {
      canonical: `https://bruin.co.in/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} — ₹${inrPrice} | BRUIN`,
      description: product.shortDescription,
      images: [{ url: product.primaryImage }],
    },
  };
}

async function DynamicProductContent({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  if (LEGACY_DEMO_SLUGS.has(slug)) {
    redirect("/shop");
  }
  let product = findProductFast(slug);
  if (!product) {
    await syncDbFromBlob().catch(() => {});
    product = findProductFast(slug);
  } else {
    // Non-blocking background sync so product pages render in <2ms with zero S3 wait
    void syncDbFromBlob().catch(() => {});
  }

  const productSchema = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        image: product.galleryImages?.length
          ? product.galleryImages.map((img) =>
              img.startsWith("http") ? img : `https://bruin.co.in${img}`
            )
          : [
              product.primaryImage.startsWith("http")
                ? product.primaryImage
                : `https://bruin.co.in${product.primaryImage}`,
            ],
        description: product.shortDescription,
        sku: product.sku || product.id,
        brand: {
          "@type": "Brand",
          name: "BRUIN",
        },
        material: product.metal || "Anti-Tarnish Alloy / 316L Stainless Steel",
        offers: {
          "@type": "Offer",
          url: `https://bruin.co.in/product/${product.slug}`,
          priceCurrency: "INR",
          price: Math.round(product.price * 86.5),
          availability: product.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      }
    : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      <ProductClientResolver slug={slug} initialProduct={product || null} />
    </>
  );
}

function ProductInstantSkeleton() {
  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />
      <div className="pt-24 sm:pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 aspect-square w-full rounded-2xl bg-[#111116] animate-pulse border border-white/10" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-3 w-28 rounded bg-white/10 animate-pulse" />
            <div className="h-8 w-3/4 rounded bg-white/10 animate-pulse" />
            <div className="h-10 w-1/2 rounded bg-white/10 animate-pulse" />
            <div className="h-24 w-full rounded-xl bg-white/5 animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductInstantSkeleton />}>
      <DynamicProductContent params={params} />
    </Suspense>
  );
}
