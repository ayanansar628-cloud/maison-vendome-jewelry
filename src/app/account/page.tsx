"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Package,
  Heart,
  Crown,
  MapPin,
  Phone,
  ArrowRight,
  Clock,
  Eye,
  Trash2,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

const DEMO_ORDERS = [
  {
    id: "ord-1",
    orderNumber: "MV-849201",
    date: "November 4, 2026",
    title: "The Vendôme Royal Rivière Necklace",
    total: 94000,
    status: "Secured in Place Vendôme Vault",
    step: 3, // 1: Atelier, 2: Hallmarking, 3: Vault, 4: In Transit, 5: Delivered
    deliveryMethod: "White Glove Armored Courier",
    image: "/images/products/necklace-solitaire-1.jpg",
  },
  {
    id: "ord-2",
    orderNumber: "MV-712849",
    date: "September 18, 2026",
    title: "L'Étoile Solitaire 5.20ct Diamond Ring",
    total: 78000,
    status: "Delivered to Residence",
    step: 5,
    deliveryMethod: "Place Vendôme Private Salon",
    image: "/images/products/ring-etoile-1.jpg",
  },
];

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "concierge">("orders");

  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-6 md:px-12">
        {/* VIP Profile Header */}
        <div className="rounded-3xl bg-[#0c0c10] border border-white/10 p-8 md:p-12 mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#BFA77A] to-white flex items-center justify-center text-black font-serif text-3xl font-medium shadow-[0_0_30px_rgba(191,167,122,0.4)]">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl text-white">
                  Lady Aurelia Montgomery
                </h1>
                <Crown className="w-5 h-5 text-[#BFA77A]" />
              </div>
              <p className="text-xs text-[#BFA77A] uppercase tracking-[0.25em] font-medium mt-1">
                L&apos;Étoile Privée • Tier Platinum
              </p>
              <p className="text-xs text-white/50 mt-0.5">
                Place Vendôme Private Client since 2018 • Personal Joaillier: M. Pierre de Laurent
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/40 block">
                Privilege Honorarium
              </span>
              <span className="font-serif text-lg text-[#DFCCA4]">
                10% VIP Privilege Active
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 gap-8 mb-10 text-xs font-sans uppercase tracking-wider">
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-4 transition-all cursor-pointer ${
              activeTab === "orders"
                ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[1px]"
                : "text-white/50 hover:text-white"
            }`}
          >
            Acquisition History ({DEMO_ORDERS.length})
          </button>
          <button
            onClick={() => setActiveTab("wishlist")}
            className={`pb-4 transition-all cursor-pointer ${
              activeTab === "wishlist"
                ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[1px]"
                : "text-white/50 hover:text-white"
            }`}
          >
            Saved Creations ({wishlist.length})
          </button>
          <button
            onClick={() => setActiveTab("concierge")}
            className={`pb-4 transition-all cursor-pointer ${
              activeTab === "concierge"
                ? "text-[#BFA77A] font-semibold border-b-2 border-[#BFA77A] -mb-[1px]"
                : "text-white/50 hover:text-white"
            }`}
          >
            Personal Joaillier Desk
          </button>
        </div>

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {DEMO_ORDERS.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-[#09090c] border border-white/10 p-6 md:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-6">
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-black shrink-0 border border-white/10">
                    <Image src={order.image} alt={order.title} fill className="object-cover" sizes="96px" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#BFA77A] font-semibold">
                        {order.orderNumber}
                      </span>
                      <span className="text-white/40 text-xs">• {order.date}</span>
                    </div>
                    <h3 className="font-serif text-xl text-white mt-1">
                      {order.title}
                    </h3>
                    <p className="text-xs text-white/60 mt-1">
                      Protocol: {order.deliveryMethod}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col lg:items-end gap-3 w-full lg:w-auto">
                  <span className="text-xl font-sans font-medium text-[#DFCCA4]">
                    {formatPrice(order.total)}
                  </span>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{order.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === "wishlist" && (
          <div>
            {wishlist.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <Heart className="w-12 h-12 text-[#BFA77A]/40 mx-auto" />
                <h3 className="font-serif text-2xl text-white">No creations saved yet</h3>
                <p className="text-xs text-white/50 max-w-sm mx-auto">
                  Click the heart icon on any high jewellery piece to curate your private collection.
                </p>
                <Link
                  href="/shop"
                  className="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#BFA77A] text-black text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors"
                >
                  Explore Creations
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#0a0a0d] border border-white/10 overflow-hidden flex flex-col p-4 justify-between"
                  >
                    <div className="relative aspect-4/3 w-full rounded-xl overflow-hidden bg-black mb-4">
                      <Image src={item.primaryImage} alt={item.name} fill className="object-cover" sizes="400px" />
                      <button
                        onClick={() => toggleWishlist(item)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white/70 hover:text-red-400"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#BFA77A]">
                        {item.collection}
                      </span>
                      <h4 className="font-serif text-lg text-white truncate">{item.name}</h4>
                      <p className="text-base font-sans font-medium text-[#DFCCA4] mt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex gap-2">
                      <button
                        onClick={() => addToCart(item, 1)}
                        className="flex-1 py-2 rounded-lg bg-[#BFA77A] text-black font-semibold text-xs uppercase tracking-wider hover:bg-white transition-colors flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Move to Bag</span>
                      </button>
                      <Link
                        href={`/product/${item.slug}`}
                        className="p-2 rounded-lg border border-white/20 text-white/70 hover:text-white"
                        aria-label="View product"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Personal Joaillier Concierge Desk */}
        {activeTab === "concierge" && (
          <div className="max-w-3xl bg-[#09090c] border border-white/10 rounded-2xl p-8 md:p-12 space-y-6">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6">
              <div className="w-16 h-16 rounded-full bg-white/10 border border-[#BFA77A] flex items-center justify-center text-[#BFA77A] font-serif text-2xl">
                PdL
              </div>
              <div>
                <h3 className="font-serif text-2xl text-white">M. Pierre de Laurent</h3>
                <p className="text-xs text-[#BFA77A] uppercase tracking-widest">
                  Senior Joaillier Director • Place Vendôme
                </p>
                <p className="text-xs text-white/50 mt-0.5">
                  Direct Line: +33 (0)1 42 68 00 12 • pierre.delaurent@vendome.com
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/70 font-sans leading-relaxed">
              &ldquo;Lady Montgomery, it is my privilege to attend to your acquisitions.
              Should you require stone sourcing for an anniversary commission or an armored
              viewing at your residence in Paris, please contact my private desk directly.&rdquo;
            </p>

            <div className="pt-4 flex gap-4">
              <Link
                href="/contact"
                className="px-6 py-3 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors inline-block"
              >
                Schedule Private Viewing
              </Link>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

