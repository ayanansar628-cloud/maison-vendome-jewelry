"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Product, CartItem, Category } from "@/types";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import bruinCatalog from "@/data/bruinCatalog.json";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";

export interface PublicPromoBanner {
  code: string;
  title: string;
  description?: string;
  type: "percentage" | "fixed";
  value: number;
  minOrderValue: number;
  appliesTo: string;
  productIds?: string[];
  startsAt?: string | null;
  expiresAt?: string | null;
}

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
    selectedMetal?: string,
    engraving?: string,
    overwriteQuantity?: boolean
  ) => void;
  removeFromCart: (productId: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void;
  clearCart: () => void;
  subtotal: number;
  discount: number;
  giftWrapFee: number;
  shipping: number;
  total: number;
  promoCode: string;
  applyPromoCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removePromoCode: () => void;
  isGiftWrapped: boolean;
  setIsGiftWrapped: (val: boolean) => void;
  giftMessage: string;
  setGiftMessage: (msg: string) => void;
  liveProducts: Product[];
  liveCategories: Category[];
  publicPromos: PublicPromoBanner[];
  storeBanner: string;
  refreshCatalog: () => Promise<void>;
  resolveLiveProduct: (product: Product) => Product;
  getProductPromos: (product: Product) => PublicPromoBanner[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isGiftWrapped, setIsGiftWrapped] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const [liveProducts, setLiveProducts] = useState<Product[]>(bruinCatalog as unknown as Product[]);
  const [liveCategories, setLiveCategories] = useState<Category[]>(CATEGORIES);
  const [publicPromos, setPublicPromos] = useState<PublicPromoBanner[]>([]);
  const [storeBanner, setStoreBanner] = useState("");

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch(`/api/catalog/offers?t=${Date.now()}`, { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      if (!data) return;

      let mergedList: Product[] = [];
      if (Array.isArray(data.products)) {
        mergedList = data.products;
      }

      // Blend any client-side saved products from localStorage
      try {
        const localRaw = localStorage.getItem("maison_custom_products");
        if (localRaw) {
          const localCustom = JSON.parse(localRaw) as Product[];
          if (Array.isArray(localCustom)) {
            const seen = new Set(mergedList.map((p) => p.id));
            const fresh = localCustom.filter((lp) => !seen.has(lp.id));
            mergedList = [...fresh, ...mergedList];
          }
        }
      } catch {
        // ignore
      }

      setLiveProducts(mergedList);

      const offerMap = new Map<string, Product>(
        mergedList.map((p: Product) => [p.id, p])
      );
      setItems((prev) =>
        prev.map((it) => {
          const live = offerMap.get(it.product.id);
          if (!live) return it;
          return {
            ...it,
            selectedMetal:
              it.selectedMetal && /18K|Platinum/i.test(it.selectedMetal)
                ? live.metal
                : it.selectedMetal,
            product: {
              ...it.product,
              name: live.name,
              metal: live.metal,
              gemstone: live.gemstone,
              price: live.price,
              originalPrice: live.originalPrice,
              discountPercent: live.discountPercent,
              inStock: live.inStock,
              availabilityStatus: live.availabilityStatus,
              stockCount: live.stockCount,
            },
          };
        })
      );

      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setLiveCategories(data.categories);
      }
      if (Array.isArray(data.publicPromos)) {
        setPublicPromos(data.publicPromos);
      }
      if (data.storeSettings?.announcementBanner) {
        setStoreBanner(data.storeSettings.announcementBanner);
      }
    } catch {
      // ignore
    }
  }, []);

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

        // Check if any custom products were saved locally
        const localRaw = localStorage.getItem("maison_custom_products");
        if (localRaw) {
          const localCustom = JSON.parse(localRaw) as Product[];
          if (Array.isArray(localCustom) && localCustom.length > 0) {
            setLiveProducts(localCustom);
          }
        }
      } catch {
        // ignore
      }

      setIsMounted(true);
      void refreshCatalog();
    };

    void hydrateCart();
    return () => {
      cancelled = true;
    };
  }, [refreshCatalog]);

  // Real-time catalog update listener for instant zero-refresh synchronization
  useEffect(() => {
    // 1. Instant cross-tab & cross-window updates via BroadcastChannel, Storage, and Focus
    const unsubscribe = subscribeToRealtimeUpdates((type) => {
      if (type === "CATALOG_UPDATED" || type === "ALL" || type === "DISCOUNTS_UPDATED") {
        void refreshCatalog();
      }
    });

    // 2. Gentle 6-second auto-sync loop (only active while tab is visible) for cross-device sync
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        void refreshCatalog();
      }
    }, 6000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [refreshCatalog]);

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

  const lastAddRef = useRef<{ id: string; time: number }>({ id: "", time: 0 });

  const addToCart = (
    product: Product,
    quantity: number = 1,
    selectedSize?: string,
    selectedMetal?: string,
    engraving?: string,
    overwriteQuantity: boolean = false
  ) => {
    // 500ms debounce guard to prevent double-tap or ghost touch/click duplication
    const now = Date.now();
    const sizeToUse = selectedSize || (product.availableSizes ? product.availableSizes[0] : undefined);
    const itemKey = `${product.id}-${sizeToUse || ""}`;
    if (lastAddRef.current.id === itemKey && now - lastAddRef.current.time < 500) {
      return;
    }
    lastAddRef.current = { id: itemKey, time: now };

    const validQuantity = Math.max(1, Math.floor(quantity || 1));
    const metalToUse = selectedMetal || product.metal;

    setItems((prev) => {
      const index = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === sizeToUse
      );
      if (index > -1) {
        const copy = [...prev];
        copy[index].quantity = overwriteQuantity
          ? validQuantity
          : copy[index].quantity + validQuantity;
        return copy;
      } else {
        return [
          ...prev,
          {
            product,
            quantity: validQuantity,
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
  const giftWrapFee = isGiftWrapped ? Number((99 / 86.5).toFixed(4)) : 0;
  const shipping = 0; // Delivery calculated cleanly in CartDrawer & Checkout (₹99)
  const total = Math.max(0, subtotal - appliedDiscount + shipping);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const liveProductMap = useMemo(
    () => new Map(liveProducts.map((p) => [p.id, p])),
    [liveProducts]
  );

  const resolveLiveProduct = useCallback(
    (product: Product): Product => {
      return liveProductMap.get(product.id) || product;
    },
    [liveProductMap]
  );

  const getProductPromos = useCallback(
    (product: Product): PublicPromoBanner[] => {
      return publicPromos.filter((promo) => {
        if (promo.productIds && promo.productIds.length > 0) {
          return (
            promo.productIds.includes(product.id) ||
            promo.productIds.includes(product.slug)
          );
        }
        return (
          promo.appliesTo === "all" ||
          promo.appliesTo === product.category ||
          promo.appliesTo === product.id
        );
      });
    },
    [publicPromos]
  );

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
        giftWrapFee,
        shipping,
        total,
        promoCode,
        applyPromoCode,
        removePromoCode,
        isGiftWrapped,
        setIsGiftWrapped,
        giftMessage,
        setGiftMessage,
        liveProducts,
        liveCategories,
        publicPromos,
        storeBanner,
        refreshCatalog,
        resolveLiveProduct,
        getProductPromos,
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

