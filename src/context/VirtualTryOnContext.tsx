"use client";

import React, { createContext, useContext, useState } from "react";
import { Product } from "@/types";

interface VirtualTryOnContextType {
  isOpen: boolean;
  product: Product | null;
  openTryOn: (product: Product) => void;
  closeTryOn: () => void;
}

const VirtualTryOnContext = createContext<VirtualTryOnContextType | undefined>(undefined);

export function VirtualTryOnProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);

  const openTryOn = (p: Product) => {
    setProduct(p);
    setIsOpen(true);
  };

  const closeTryOn = () => {
    setIsOpen(false);
    setProduct(null);
  };

  return (
    <VirtualTryOnContext.Provider value={{ isOpen, product, openTryOn, closeTryOn }}>
      {children}
    </VirtualTryOnContext.Provider>
  );
}

export function useVirtualTryOn() {
  const context = useContext(VirtualTryOnContext);
  if (!context) {
    throw new Error("useVirtualTryOn must be used within a VirtualTryOnProvider");
  }
  return context;
}

