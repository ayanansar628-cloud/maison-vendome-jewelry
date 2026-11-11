"use client";

import React from "react";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { QuickViewProvider } from "@/context/QuickViewContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <WishlistProvider>
        <CartProvider>
          <QuickViewProvider>{children}</QuickViewProvider>
        </CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}

