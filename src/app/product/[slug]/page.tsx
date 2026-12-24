import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import bruinCatalog from "@/data/bruinCatalog.json";
import { getEffectiveCatalogProducts, syncDbFromBlob } from "@/lib/db";
import { Product } from "@/types";
import { ProductClientResolver } from "./ProductClientResolver";
import { Header } from "@/components/navigation/Header";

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
  if (!product) return { title: "BRUIN | Product Not Found" };

  return {
    title: `${product.name} | BRUIN | Ice Out The Ordinary`,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | BRUIN`,
      description: product.shortDescription,
      images: [{ url: product.primaryImage }],
    },
  };
}

async function DynamicProductContent({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  let product = findProductFast(slug);
  if (!product) {
    await syncDbFromBlob().catch(() => {});
    product = findProductFast(slug);
  } else {
    // Non-blocking background sync so product pages render in <2ms with zero S3 wait
    void syncDbFromBlob().catch(() => {});
  }

  return <ProductClientResolver slug={slug} initialProduct={product || null} />;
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
