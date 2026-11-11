"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, CartItem, MetalType } from "@/types";

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedSize?: string,
    selectedMetal?: MetalType,
    engraving?: string
  ) => void;
  removeFromCart: (productId: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void;
  clearCart: () => void;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode: string;
  applyPromoCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removePromoCode: () => void;
  isGiftWrapped: boolean;
  setIsGiftWrapped: (val: boolean) => void;
  giftMessage: string;
  setGiftMessage: (msg: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isGiftWrapped, setIsGiftWrapped] = useState(true);
  const [giftMessage, setGiftMessage] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const hydrateCart = async () => {
      await Promise.resolve();
      if (cancelled) return;

      try {
        const saved = localStorage.getItem("maison_cart");
        if (saved) {
          setItems(JSON.parse(saved));
        }
        const savedPromo = localStorage.getItem("maison_promo");
        if (savedPromo) {
          setPromoCode(savedPromo);
        }
      } catch {
        // ignore
      }

      setIsMounted(true);

      // Sync live admin catalogue pricing / stock overrides onto cart items
      try {
        const res = await fetch("/api/catalog/offers");
        const data = res.ok ? await res.json() : null;
        if (cancelled || !data?.products || !Array.isArray(data.products)) return;
        const offerMap = new Map<
          string,
          { price: number; originalPrice?: number; inStock: boolean }
        >(
          data.products.map(
            (p: { id: string; price: number; originalPrice?: number; inStock: boolean }) => [
              p.id,
              p,
            ]
          )
        );
        setItems((prev) =>
          prev.map((it) => {
            const live = offerMap.get(it.product.id);
            if (!live) return it;
            return {
              ...it,
              product: {
                ...it.product,
                price: live.price,
                originalPrice: live.originalPrice ?? it.product.originalPrice,
                inStock: live.inStock,
              },
            };
          })
        );
      } catch {
        // ignore
      }
    };

    void hydrateCart();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isMounted || !promoCode || items.length === 0) {
      return;
    }

    let cancelled = false;
    const revalidate = async () => {
      try {
        const sub = items.reduce((s, it) => s + it.product.price * it.quantity, 0);
        const res = await fetch("/api/discounts/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: promoCode,
            items: items.map((it) => ({
              productId: it.product.id,
              slug: it.product.slug,
              quantity: it.quantity,
            })),
            subtotal: sub,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.valid) {
          setDiscount(Number(data.discountAmount) || 0);
        } else {
          setPromoCode("");
          setDiscount(0);
          try {
            localStorage.removeItem("maison_promo");
          } catch {
            // ignore
          }
        }
      } catch {
        // Keep current discount if transient offline state
      }
    };

    revalidate();
    return () => {
      cancelled = true;
    };
  }, [isMounted, promoCode, items]);

  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem("maison_cart", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, isMounted]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (
    product: Product,
    quantity: number = 1,
    selectedSize?: string,
    selectedMetal?: MetalType,
    engraving?: string
  ) => {
    const sizeToUse = selectedSize || (product.availableSizes ? product.availableSizes[0] : undefined);
    const metalToUse = selectedMetal || product.metal;

    setItems((prev) => {
      const index = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === sizeToUse
      );
      if (index > -1) {
        const copy = [...prev];
        copy[index].quantity += quantity;
        return copy;
      } else {
        return [
          ...prev,
          {
            product,
            quantity,
            selectedSize: sizeToUse,
            selectedMetal: metalToUse,
            engraving,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, selectedSize?: string) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && (!selectedSize || item.selectedSize === selectedSize))
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId && (!selectedSize || item.selectedSize === selectedSize)) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode("");
    setDiscount(0);
    try {
      localStorage.removeItem("maison_promo");
    } catch {
      // ignore
    }
  };

  const applyPromoCode = async (
    code: string
  ): Promise<{ success: boolean; message: string }> => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      return { success: false, message: "Please enter a privilege code." };
    }

    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleaned,
          items: items.map((it) => ({
            productId: it.product.id,
            slug: it.product.slug,
            quantity: it.quantity,
          })),
          subtotal,
        }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        const appliedCode = data.coupon?.code || cleaned;
        setPromoCode(appliedCode);
        setDiscount(Number(data.discountAmount) || 0);
        try {
          localStorage.setItem("maison_promo", appliedCode);
        } catch {
          // ignore
        }
        return {
          success: true,
          message: data.message || "Privilege code applied.",
        };
      }
      return {
        success: false,
        message: data.message || "Invalid VIP Invitation Code.",
      };
    } catch {
      return {
        success: false,
        message: "Unable to verify privilege code right now.",
      };
    }
  };

  const removePromoCode = () => {
    setPromoCode("");
    setDiscount(0);
    try {
      localStorage.removeItem("maison_promo");
    } catch {
      // ignore
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const appliedDiscount = promoCode ? Math.min(subtotal, Math.max(0, discount)) : 0;
  const shipping = 0; // Always complimentary white glove insured courier
  const total = Math.max(0, subtotal - appliedDiscount + shipping);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        discount: appliedDiscount,
        shipping,
        total,
        promoCode,
        applyPromoCode,
        removePromoCode,
        isGiftWrapped,
        setIsGiftWrapped,
        giftMessage,
        setGiftMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

