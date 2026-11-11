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
  applyPromoCode: (code: string) => { success: boolean; message: string };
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
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = localStorage.getItem("maison_cart");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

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
  };

  const applyPromoCode = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === "VENDOMEVIP" || cleaned === "ETOILE10") {
      setPromoCode(cleaned);
      setDiscountPercent(10);
      return { success: true, message: "VIP Privilege 10% Honorarium Applied" };
    } else if (cleaned === "HAUTEJOAILLERIE") {
      setPromoCode(cleaned);
      setDiscountPercent(15);
      return { success: true, message: "Haute Joaillerie Atelier 15% Privilege Applied" };
    }
    return { success: false, message: "Invalid VIP Invitation Code" };
  };

  const removePromoCode = () => {
    setPromoCode("");
    setDiscountPercent(0);
  };

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = Math.round(subtotal * (discountPercent / 100));
  const shipping = 0; // Always complimentary white glove insured courier
  const total = Math.max(0, subtotal - discount + shipping);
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
        discount,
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

