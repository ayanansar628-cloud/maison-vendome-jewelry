import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Executive Vault Administration | Maison Vendôme",
  description:
    "Private Maison Vendôme executive portal for acquisitions, discounts, catalogue pricing, and concierge management.",
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#040406] text-white flex items-center justify-center font-serif text-lg text-white/60">
          Initializing Executive Vault...
        </div>
      }
    >
      <AdminDashboardClient />
    </Suspense>
  );
}

