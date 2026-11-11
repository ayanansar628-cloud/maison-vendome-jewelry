import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import { getEffectiveCatalogProducts } from "@/lib/db";
import { ProductDetailClient } from "./ProductDetailClient";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const catalog = getEffectiveCatalogProducts({ includeUnpublished: false, includeArchived: false });
  const product = catalog.find((p) => p.slug === slug);
  if (!product) return { title: "Creation Not Found | Maison Vendôme" };

  return {
    title: `${product.name} | Maison Vendôme Haute Joaillerie Paris`,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | Maison Vendôme`,
      description: product.shortDescription,
      images: [{ url: product.primaryImage }],
    },
  };
}

async function DynamicProductContent({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  const catalog = getEffectiveCatalogProducts({ includeUnpublished: false, includeArchived: false });
  const product = catalog.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient key={product.id} product={product} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#000000]" />}>
      <DynamicProductContent params={params} />
    </Suspense>
  );
}
