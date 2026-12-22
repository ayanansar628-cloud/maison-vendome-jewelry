"use client";

import React from "react";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { QuickViewProvider } from "@/context/QuickViewContext";
import { GenderProvider } from "@/context/GenderContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <GenderProvider>
        <WishlistProvider>
          <CartProvider>
            <QuickViewProvider>{children}</QuickViewProvider>
          </CartProvider>
        </WishlistProvider>
      </GenderProvider>
    </CurrencyProvider>
  );
}
