"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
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
  User,
  Lock,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Edit2,
  Save,
  X,
  Banknote,
  Truck,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Customer, CustomerAddress, Order } from "@/lib/db";
import { subscribeToRealtimeUpdates } from "@/lib/syncEvents";

type AccountTab =
  | "dashboard"
  | "orders"
  | "tracking"
  | "addresses"
  | "details"
  | "password";

export default function AccountPage() {
  const router = useRouter();
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState<AccountTab>("dashboard");
  const [mobileView, setMobileView] = useState<"menu" | AccountTab>("menu");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected Order for Modal View
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  // Profile Edit State
  const [editName, setEditName] = useState("");
  const [editMobile, setEditMobile] = useState("");
  const [editMarketingOptIn, setEditMarketingOptIn] = useState(true);
  const [editAddress, setEditAddress] = useState("");
  const [editDistrict, setEditDistrict] = useState("");
  const [editState, setEditState] = useState("");
  const [editPinCode, setEditPinCode] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  const hydrateSession = (
    ok: boolean,
    data: {
      authenticated?: boolean;
      customer?: Customer;
      orders?: Order[];
      addresses?: CustomerAddress[];
    } | null
  ) => {
    if (ok && data?.authenticated && data.customer) {
      setCustomer(data.customer);
      setOrders(data.orders || []);
      setAddresses(data.addresses || []);

      setEditName(data.customer.fullName || "");
      setEditMobile(data.customer.mobile || "");
      setEditMarketingOptIn(data.customer.marketingOptIn !== false);

      const defAddr = (data.addresses || [])[0];
      if (defAddr) {
        setEditAddress(defAddr.fullAddress || "");
        setEditDistrict(defAddr.district || "");
        setEditState(defAddr.state || "");
        setEditPinCode(defAddr.pinCode || "");
      }
    } else {
      setCustomer(null);
    }
  };

  const fetchSession = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      hydrateSession(res.ok, data);
    } catch {
      setCustomer(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (active) hydrateSession(ok, data);
      })
      .catch(() => {
        if (active) setCustomer(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    const refreshOrdersSilently = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.authenticated && Array.isArray(d.orders)) {
            setOrders(d.orders);
          }
        })
        .catch(() => null);
    };

    const handleFocusRefresh = () => {
      refreshOrdersSilently();
    };
    window.addEventListener("focus", handleFocusRefresh);

    const unsubscribe = subscribeToRealtimeUpdates((evt) => {
      if (evt === "ORDERS_UPDATED" || evt === "ALL") {
        refreshOrdersSilently();
      }
    });

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        refreshOrdersSilently();
      }
    }, 8000);

    return () => {
      active = false;
      window.removeEventListener("focus", handleFocusRefresh);
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const activeViewingOrder = viewingOrder
    ? orders.find((x) => x.id === viewingOrder.id) || viewingOrder
    : null;

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMessage("");

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editName,
          mobile: editMobile,
          marketingOptIn: editMarketingOptIn,
          fullAddress: editAddress,
          district: editDistrict,
          state: editState,
          pinCode: editPinCode,
        }),
      });

      const data = await res.json();
      setIsSavingProfile(false);

      if (res.ok) {
        setProfileMessage("Profile and delivery address updated successfully.");
        fetchSession();
      } else {
        setProfileMessage(data.error || "Failed to update profile.");
      }
    } catch {
      setIsSavingProfile(false);
      setProfileMessage("Network error saving profile.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingPassword(true);
    setPasswordMessage("");

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword,
        }),
      });

      const data = await res.json();
      setIsChangingPassword(false);

      if (res.ok) {
        setPasswordMessage("Passphrase updated successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setPasswordMessage(data.error || "Failed to update passphrase.");
      }
    } catch {
      setIsChangingPassword(false);
      setPasswordMessage("Network error updating passphrase.");
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#000000] text-white">
        <Header />
        <div className="pt-36 pb-32 text-center font-serif text-white/50 text-xl">
          Loading Account...
        </div>
        <Footer />
      </main>
    );
  }

  // If not logged in, prompt to log in or register
  if (!customer) {
    return (
      <main className="min-h-screen bg-[#000000] text-white">
        <Header />
        <div className="pt-36 pb-24 max-w-xl mx-auto px-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-white">
            <User className="w-8 h-8 text-[#BFC3C8]" />
          </div>
          <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
            <span>Client Account</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-white">Sign In to Your Account</h1>
          <p className="text-xs sm:text-sm text-white/60 font-sans leading-relaxed">
            Please sign in to access your order history, live armored courier tracking, saved addresses,
            and personal joaillier consultations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/login?redirect=/account"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-[0.2em] transition-all shadow-[0_0_20px_rgba(255,255,255,0.35)]"
            >
              Sign In
            </Link>
            <Link
              href="/register?redirect=/account"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full border border-white/20 hover:border-white text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all bg-white/5 hover:bg-white/10"
            >
              Sign Up / Create Account
            </Link>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  const defaultAddress = addresses[0];

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        {/* =========================================================
            MOBILE VIEW: Dedicated Mobile Account Hub (< md)
        ========================================================= */}
        {mobileView === "menu" ? (
          <div className="block md:hidden space-y-5 mb-8">
            {/* VIP Profile Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-b from-[#141418] to-[#08080a] border border-white/15 flex items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#BFC3C8] via-white to-[#E8E8E8] flex items-center justify-center text-black font-serif text-xl font-bold shrink-0">
                  {customer.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-serif text-base text-white truncate font-light">{customer.fullName}</h2>
                    <Crown className="w-3.5 h-3.5 text-[#BFC3C8] shrink-0" />
                  </div>
                  <p className="text-[10px] font-mono text-[#BFC3C8] uppercase tracking-wider">VIP Collector</p>
                  <p className="text-xs text-white/50 truncate font-mono">{customer.email}</p>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] font-mono uppercase text-white/40 block">Orders</span>
                <span className="font-serif text-2xl text-white font-light">{orders.length}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] font-mono uppercase text-white/40 block">Payment</span>
                <span className="text-xs font-medium text-emerald-400 truncate block mt-1">Cash on Delivery</span>
              </div>
            </div>

            {/* Navigation Menu List */}
            <div className="rounded-2xl bg-[#0a0a0d] border border-white/10 divide-y divide-white/5 overflow-hidden">
              <button
                onClick={() => { setMobileView("orders"); setActiveTab("orders"); }}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-sm font-sans text-white">My Orders</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/80">{orders.length}</span>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </div>
              </button>

              <button
                onClick={() => { setMobileView("tracking"); setActiveTab("tracking"); }}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-sm font-sans text-white">Track Orders</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30" />
              </button>

              <button
                onClick={() => { setMobileView("addresses"); setActiveTab("addresses"); }}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-sm font-sans text-white">Saved Addresses</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/80">{addresses.length}</span>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </div>
              </button>

              <button
                onClick={() => { setMobileView("details"); setActiveTab("details"); }}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-sm font-sans text-white">Account Details</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30" />
              </button>

              <button
                onClick={() => { setMobileView("password"); setActiveTab("password"); }}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-[#BFC3C8]" />
                  <span className="text-sm font-sans text-white">Change Password</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30" />
              </button>

              {customer.role === "admin" && (
                <Link
                  href="/admin/orders"
                  className="w-full p-4 flex items-center justify-between hover:bg-white/5 active:bg-white/10 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Crown className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-sans text-amber-300">Admin Orders Portal</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-white/30" />
                </Link>
              )}
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full p-3.5 rounded-2xl bg-red-950/20 hover:bg-red-950/30 border border-red-500/20 text-red-300 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          /* Mobile Subview Header */
          <div className="flex md:hidden items-center justify-between mb-6 pb-3 border-b border-white/15">
            <button
              onClick={() => setMobileView("menu")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Account Menu</span>
            </button>
            <span className="text-xs font-mono text-[#BFC3C8] uppercase tracking-wider capitalize">
              {mobileView}
            </span>
          </div>
        )}

        {/* VIP Profile Header (Desktop >= md) */}
        <div className="hidden md:flex rounded-3xl bg-gradient-to-b from-[#121217] via-[#08080a] to-[#040404] border border-white/15 p-6 sm:p-10 mb-8 sm:mb-12 flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#BFC3C8] via-white to-[#E8E8E8] flex items-center justify-center text-black font-serif text-2xl sm:text-3xl font-bold shadow-[0_0_30px_rgba(255,255,255,0.4)] shrink-0">
              {customer.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl text-white font-light">
                  {customer.fullName}
                </h1>
                <Crown className="w-5 h-5 text-[#BFC3C8]" />
              </div>
              <p className="text-[11px] text-[#BFC3C8] uppercase tracking-[0.22em] font-mono mt-1">
                Maison Vendôme Private Collector {customer.role === "admin" ? "• [Admin]" : ""}
              </p>
              <p className="text-xs text-white/50 font-mono mt-0.5">
                {customer.email} • +91 {customer.mobile}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {customer.role === "admin" && (
              <Link
                href="/admin/orders"
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 text-xs font-mono uppercase tracking-wider transition-all"
              >
                Admin Orders Portal ↗
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-full border border-white/20 hover:border-red-500/50 hover:bg-red-950/30 text-white/70 hover:text-red-300 text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Desktop >= md) */}
        <div className="hidden md:flex border-b border-white/10 gap-2 sm:gap-4 mb-8 overflow-x-auto pb-2 scrollbar-none text-xs font-mono uppercase tracking-wider">
          {[
            { id: "dashboard", label: "Dashboard" },
            { id: "orders", label: `My Orders (${orders.length})` },
            { id: "tracking", label: "Track Orders" },
            { id: "addresses", label: "My Addresses" },
            { id: "details", label: "Account Details" },
            { id: "password", label: "Change Password" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as AccountTab)}
              className={`px-4 py-2 rounded-full transition-all border whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? "bg-white text-black border-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                  : "bg-white/5 text-white/60 hover:text-white border-white/10 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab contents (Hidden on mobile if on menu, always visible on desktop) */}
        <div className={mobileView === "menu" ? "hidden md:block" : "block"}>

        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-[#0a0a0d] border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-mono text-white/40 block">Total Acquisitions</span>
                <span className="font-serif text-3xl sm:text-4xl text-white font-light">
                  {orders.length}
                </span>
                <p className="text-xs text-white/50">Secured in Place Vendôme Vault</p>
              </div>

              <div className="p-6 rounded-3xl bg-[#0a0a0d] border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-mono text-white/40 block">Payment Method</span>
                <span className="font-serif text-xl sm:text-2xl text-[#E8E8E8] font-medium block">
                  Cash on Delivery
                </span>
                <p className="text-xs text-emerald-400 font-mono">White-Glove Armored Handover</p>
              </div>

              <div className="p-6 rounded-3xl bg-[#0a0a0d] border border-white/10 space-y-2">
                <span className="text-[10px] uppercase font-mono text-white/40 block">Saved Address</span>
                <span className="font-serif text-lg text-white truncate block">
                  {defaultAddress ? defaultAddress.district : "None Recorded"}
                </span>
                <p className="text-xs text-white/50">
                  {defaultAddress ? `${defaultAddress.state} - ${defaultAddress.pinCode}` : "Add an address below"}
                </p>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0d] border border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="font-serif text-xl text-white">Recent Acquisition Activity</h3>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-mono uppercase tracking-wider text-[#BFC3C8] hover:text-white flex items-center gap-1"
                >
                  <span>View All Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Package className="w-10 h-10 text-white/30 mx-auto" />
                  <p className="text-xs text-white/50">You have not placed any orders yet.</p>
                  <Link
                    href="/shop"
                    className="inline-block mt-2 px-6 py-2 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider"
                  >
                    Explore High Jewellery Collection
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {orders.slice(0, 3).map((order) => (
                    <div
                      key={order.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 rounded-xl bg-black border border-white/15 overflow-hidden shrink-0">
                          <Image
                            src={order.items[0]?.image || "/images/collections/cat-rings.jpg"}
                            alt={order.items[0]?.name || "Item"}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-mono text-xs font-bold text-white tracking-wider block">
                            {order.id}
                          </span>
                          <span className="font-serif text-sm text-white/90">
                            {order.items[0]?.name}
                            {order.items.length > 1 ? ` (+${order.items.length - 1} more)` : ""}
                          </span>
                          <span className="text-[10px] text-white/40 font-mono block">
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="font-mono font-bold text-xs sm:text-sm text-white block">
                            {formatPrice(order.total)}
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400">
                            COD • {order.orderStatus}
                          </span>
                        </div>
                        <button
                          onClick={() => setViewingOrder(order)}
                          className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 text-xs font-mono uppercase tracking-wider transition-all"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MY ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-white">Your Order Archive ({orders.length})</h2>
              <span className="text-xs font-mono text-white/50">Maison Vendôme Certified</span>
            </div>

            {orders.length === 0 ? (
              <div className="p-16 rounded-3xl bg-[#0a0a0d] border border-white/10 text-center space-y-4">
                <Package className="w-12 h-12 text-white/30 mx-auto" />
                <h3 className="font-serif text-xl text-white">No orders placed yet</h3>
                <p className="text-xs text-white/50 max-w-sm mx-auto">
                  Acquire rare gemstones and bespoke cathedral settings with complimentary armored courier delivery.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider"
                >
                  Browse Catalogue
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-6 rounded-3xl bg-[#0a0a0d] border border-white/10 hover:border-white/25 transition-all shadow-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-white tracking-wider">
                            {o.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[9px] font-mono text-emerald-300 border border-emerald-500/30 uppercase">
                            COD: {o.paymentStatus}
                          </span>
                        </div>
                        <span className="text-[10px] text-white/40 font-mono mt-0.5 block">
                          Placed on{" "}
                          {new Date(o.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-white border border-white/20">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          {o.orderStatus}
                        </span>
                        <button
                          onClick={() => setViewingOrder(o)}
                          className="px-4 py-1.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>

                    {/* Order Items List */}
                    <div className="divide-y divide-white/5">
                      {o.items.map((it, idx) => (
                        <div key={idx} className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-lg bg-black border border-white/15 overflow-hidden shrink-0">
                              <Image src={it.image} alt={it.name} fill className="object-cover" />
                            </div>
                            <div>
                              <p className="font-serif text-sm text-white">{it.name}</p>
                              <p className="text-[10px] text-white/40 font-mono">
                                Qty: {it.quantity} {it.selectedMetal ? `• ${it.selectedMetal}` : ""}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-white">
                            {formatPrice(it.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* AWB / Shipment Tracking Summary Row */}
                    {(o.trackingNumber || o.courierPartner || o.trackingUrl) && (
                      <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                          <div className="flex items-center gap-1.5 text-white/80">
                            <Truck className="w-3.5 h-3.5 text-[#BFC3C8]" />
                            <span className="text-white/50">Courier:</span>
                            <span className="font-medium text-white">
                              {o.courierPartner || "Armored Transit Partner"}
                            </span>
                          </div>
                          {o.trackingNumber && (
                            <div className="flex items-center gap-1.5 font-mono">
                              <span className="text-white/50">AWB:</span>
                              <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-200 font-semibold">
                                {o.trackingNumber}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {o.trackingUrl ? (
                            <a
                              href={o.trackingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                            >
                              <span>Track Order</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <Link
                              href={`/track-order?orderId=${encodeURIComponent(o.id)}`}
                              className="px-3.5 py-1.5 rounded-full border border-white/25 hover:bg-white hover:text-black text-white text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                            >
                              <span>Track Order</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Bottom Summary Bar */}
                    <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-white/60 gap-2">
                      <span>Delivery: {o.deliveryAddress.fullAddress}, {o.deliveryAddress.district} ({o.deliveryAddress.pinCode})</span>
                      <span className="font-bold text-white font-mono text-sm">
                        Total Amount: {formatPrice(o.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRACK ORDERS */}
        {activeTab === "tracking" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="font-serif text-2xl text-white">Live Armored Courier Tracking</h2>

            {orders.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#0a0a0d] border border-white/10 text-center">
                <p className="text-xs text-white/50">You have no active orders to track.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0d] border border-white/15 shadow-xl space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-white/40 block">Order Reference</span>
                        <h3 className="font-mono font-bold text-lg text-white">{o.id}</h3>
                        {(o.trackingNumber || o.courierPartner) && (
                          <p className="text-xs text-sky-200 font-mono mt-1">
                            {o.courierPartner ? `${o.courierPartner} · ` : ""}
                            {o.trackingNumber ? `AWB #${o.trackingNumber}` : ""}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {o.trackingUrl && (
                          <a
                            href={o.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-wider hover:bg-[#BFC3C8] inline-flex items-center gap-1"
                          >
                            <span>Track Order</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <Link
                          href={`/track-order?orderId=${encodeURIComponent(o.id)}`}
                          className="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono uppercase tracking-wider hover:bg-white/10 text-white"
                        >
                          Dedicated Tracking Page ↗
                        </Link>
                      </div>
                    </div>

                    {/* Timeline Events */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-[#BFC3C8]">
                        Status Timeline
                      </h4>
                      {o.statusTimeline.map((ev, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <Clock className="w-3.5 h-3.5 text-[#BFC3C8] shrink-0" />
                            <div>
                              <span className="font-semibold text-white uppercase text-[11px] block">
                                {ev.status}
                              </span>
                              <span className="text-white/60 text-[11px]">{ev.note}</span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-white/40 shrink-0">
                            {new Date(ev.timestamp).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MY ADDRESSES */}
        {activeTab === "addresses" && (
          <div className="max-w-2xl space-y-6 animate-in fade-in duration-300">
            <h2 className="font-serif text-2xl text-white">Saved Delivery Address</h2>
            <p className="text-xs text-white/50">
              This address is used to deliver your Cash on Delivery jewellery via armored white-glove transport.
            </p>

            <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0d] border border-white/15 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                  Full Street Address & Suite/Villa *
                </label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="e.g. Penthouse 4B, Royale Crest Apartments, MG Road"
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-white/25 focus:border-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                    District *
                  </label>
                  <input
                    type="text"
                    value={editDistrict}
                    onChange={(e) => setEditDistrict(e.target.value)}
                    placeholder="e.g. South Delhi"
                    required
                    className="w-full bg-[#121217] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                    State *
                  </label>
                  <input
                    type="text"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    placeholder="e.g. Delhi"
                    required
                    className="w-full bg-[#121217] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                    PIN Code (6 Digits) *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={editPinCode}
                    onChange={(e) => setEditPinCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="110001"
                    required
                    className="w-full bg-[#121217] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white font-mono focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              {profileMessage && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white">
                  {profileMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-6 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50"
              >
                {isSavingProfile ? "Saving Address..." : "Save Delivery Address"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: ACCOUNT DETAILS */}
        {activeTab === "details" && (
          <div className="max-w-xl space-y-6 animate-in fade-in duration-300">
            <h2 className="font-serif text-2xl text-white">Personal Client Dossier</h2>

            <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0d] border border-white/15 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Registered Email Address (Permanent ID)
                </label>
                <input
                  type="email"
                  value={customer.email}
                  disabled
                  className="w-full bg-[#121217]/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white/50 cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1.5 font-mono">
                  Mobile Number (India)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={editMobile}
                  onChange={(e) => setEditMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:border-white focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editMarketingOptIn}
                  onChange={(e) => setEditMarketingOptIn(e.target.checked)}
                  className="mt-0.5 rounded border-white/20"
                />
                <span className="text-xs text-white/75 leading-relaxed">
                  Receive private invitations, privilege codes, and new collection releases via Email &amp; WhatsApp.
                </span>
              </label>

              {profileMessage && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white">
                  {profileMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-6 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50"
              >
                {isSavingProfile ? "Updating Dossier..." : "Update Details"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: CHANGE PASSWORD */}
        {activeTab === "password" && (
          <div className="max-w-md space-y-6 animate-in fade-in duration-300">
            <h2 className="font-serif text-2xl text-white">Change Client Passphrase</h2>

            <form onSubmit={handleChangePassword} className="p-6 sm:p-8 rounded-3xl bg-[#0a0a0d] border border-white/15 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                  Current Password *
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                  New Passphrase *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#BFC3C8] mb-1 font-mono">
                  Confirm New Passphrase *
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              {passwordMessage && (
                <div
                  className={`p-3 rounded-xl text-xs ${
                    passwordMessage.includes("successfully")
                      ? "bg-emerald-950/60 text-emerald-200 border border-emerald-500/40"
                      : "bg-red-950/60 text-red-200 border border-red-500/40"
                  }`}
                >
                  {passwordMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isChangingPassword}
                className="w-full py-3 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50"
              >
                {isChangingPassword ? "Hashing Passphrase..." : "Update Password"}
              </button>
            </form>
          </div>
        )}
        </div>
      </div>

      {/* Order Details Modal */}
      {activeViewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#0c0c10] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block">Order Summary</span>
                <h3 className="font-mono font-bold text-lg text-white">{activeViewingOrder.id}</h3>
              </div>
              <button
                onClick={() => setViewingOrder(null)}
                className="p-1.5 text-white/50 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Products List */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase text-[#BFC3C8] block">Acquired Pieces</span>
              {activeViewingOrder.items.map((it, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded bg-black border border-white/15 overflow-hidden shrink-0">
                      <Image src={it.image} alt={it.name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="font-serif text-sm text-white">{it.name}</p>
                      <p className="text-[10px] text-white/50 font-mono">
                        Qty: {it.quantity} {it.selectedMetal ? `• ${it.selectedMetal}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-white">
                    {formatPrice(it.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Address & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-white/5 border border-white/10 text-xs">
              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block mb-1">
                  Delivery Destination
                </span>
                <p className="font-semibold text-white">{activeViewingOrder.deliveryAddress.fullName}</p>
                <p className="text-white/70">{activeViewingOrder.deliveryAddress.fullAddress}</p>
                <p className="text-white/70">
                  {activeViewingOrder.deliveryAddress.district}, {activeViewingOrder.deliveryAddress.state} - {activeViewingOrder.deliveryAddress.pinCode}
                </p>
                <p className="text-white/40 font-mono pt-1">+91 {activeViewingOrder.deliveryAddress.mobile}</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-white/40 block mb-1">
                  Payment Details
                </span>
                <p className="font-semibold text-white">Cash on Delivery (COD)</p>
                <p className="text-white/70">Payment Status: {activeViewingOrder.paymentStatus}</p>
                <p className="text-white/70">Order Status: {activeViewingOrder.orderStatus}</p>
                <p className="text-white/60 pt-1">Subtotal: {formatPrice(activeViewingOrder.subtotal)}</p>
                {activeViewingOrder.discount && activeViewingOrder.discount > 0 ? (
                  <p className="text-emerald-300">
                    Discount {activeViewingOrder.promoCode ? `(${activeViewingOrder.promoCode})` : ""}: -{formatPrice(activeViewingOrder.discount)}
                  </p>
                ) : null}
                <p className="font-mono font-bold text-white text-sm pt-2">
                  Total: {formatPrice(activeViewingOrder.total)}
                </p>
              </div>
            </div>

            {/* AWB & Courier Tracking Details */}
            {(activeViewingOrder.trackingNumber ||
              activeViewingOrder.courierPartner ||
              activeViewingOrder.trackingUrl) && (
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/15 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-mono text-[#BFC3C8] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Shipment &amp; AWB Tracking</span>
                  </span>
                  {activeViewingOrder.trackingUrl && (
                    <a
                      href={activeViewingOrder.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                    >
                      <span>Courier Tracking Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="text-white/45 block text-[10px] uppercase">Courier / Partner</span>
                    <span className="text-white font-medium">
                      {activeViewingOrder.courierPartner || "Armored Transit Partner"}
                    </span>
                  </div>
                  <div>
                    <span className="text-white/45 block text-[10px] uppercase">AWB Number</span>
                    <span className="font-mono text-sky-200 font-semibold">
                      {activeViewingOrder.trackingNumber || "Pending assignment"}
                    </span>
                  </div>
                </div>
                {activeViewingOrder.trackingUrl && (
                  <div className="pt-1 truncate text-[11px] text-white/55 font-mono">
                    URL:{" "}
                    <a
                      href={activeViewingOrder.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-300 hover:underline"
                    >
                      {activeViewingOrder.trackingUrl}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Action */}
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              {activeViewingOrder.trackingUrl && (
                <a
                  href={activeViewingOrder.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#BFC3C8] inline-flex items-center gap-1.5"
                >
                  <span>Track Order</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <Link
                href={`/track-order?orderId=${encodeURIComponent(activeViewingOrder.id)}`}
                className={`px-5 py-2.5 rounded-full font-semibold text-xs uppercase tracking-wider ${
                  activeViewingOrder.trackingUrl
                    ? "border border-white/25 text-white hover:bg-white/10"
                    : "bg-white text-black hover:bg-[#BFC3C8]"
                }`}
              >
                {activeViewingOrder.trackingUrl ? "Live Timeline" : "Track Order"}
              </Link>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
