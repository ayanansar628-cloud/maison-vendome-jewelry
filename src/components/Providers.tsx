"use client";

import React from "react";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { QuickViewProvider } from "@/context/QuickViewContext";
import { VirtualTryOnProvider } from "@/context/VirtualTryOnContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <WishlistProvider>
        <CartProvider>
          <QuickViewProvider>
            <VirtualTryOnProvider>{children}</VirtualTryOnProvider>
          </QuickViewProvider>
        </CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}
