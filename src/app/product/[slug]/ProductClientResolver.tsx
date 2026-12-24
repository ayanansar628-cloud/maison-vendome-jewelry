"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import bruinCatalog from "@/data/bruinCatalog.json";
import { useCart } from "@/context/CartContext";
import { ProductDetailClient } from "./ProductDetailClient";
import { ArrowLeft, Sparkles } from "lucide-react";

interface ProductClientResolverProps {
  slug: string;
  initialProduct: Product | null;
}

export function ProductClientResolver({ slug, initialProduct }: ProductClientResolverProps) {
  const { liveProducts } = useCart();

  // Resolve immediately from server prop or bundled catalog so first frame NEVER flashes black
  const bundledMatch =
    initialProduct ||
    (bruinCatalog as unknown as Product[]).find((p) => p.slug === slug || p.id === slug) ||
    null;

  const [resolvedProduct, setResolvedProduct] = useState<Product | null>(bundledMatch);
  const [hasChecked, setHasChecked] = useState(Boolean(bundledMatch));

  useEffect(() => {
    if (initialProduct) {
      setResolvedProduct(initialProduct);
      setHasChecked(true);
      return;
    }

    const foundInLive = liveProducts.find((p) => p.slug === slug || p.id === slug);
    if (foundInLive) {
      setResolvedProduct(foundInLive);
      setHasChecked(true);
      return;
    }

    try {
      const saved = localStorage.getItem("maison_custom_products");
      if (saved) {
        const list: Product[] = JSON.parse(saved);
        const found = list.find((p) => p.slug === slug || p.id === slug);
        if (found) {
          setResolvedProduct(found);
          setHasChecked(true);
          return;
        }
      }
    } catch {
      // ignore
    }

    setHasChecked(true);
  }, [slug, initialProduct, liveProducts]);

  if (resolvedProduct) {
    return <ProductDetailClient product={resolvedProduct} />;
  }

  if (!hasChecked) {
    return (
      <div className="min-h-screen bg-[#0a0a0e] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-white/5 border border-white/15 flex items-center justify-center mb-6">
        <Sparkles className="w-6 h-6 text-[#BFC3C8]" />
      </div>
      <h1 className="font-serif text-3xl sm:text-4xl text-white mb-2">
        Item Out of Stock or Archived
      </h1>
      <p className="text-xs text-white/60 max-w-md font-sans leading-relaxed mb-6">
        This affordable BRUIN fashion piece is currently sold out or archived. Browse our live anti-tarnish rings, chains, and drops in stock right now.
      </p>
      <Link
        href="/shop"
        className="px-6 py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] transition-colors text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Explore The Complete Collection</span>
      </Link>
    </div>
  );
}
