import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Cinzel, Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { ScrollToTopOnNav } from "@/components/navigation/ScrollToTopOnNav";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuickViewModal } from "@/components/product/QuickViewModal";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MAISON VENDÔME | Haute Joaillerie Paris",
  description:
    "Explore Maison Vendôme's high jewellery creations. Exceptional diamonds, rare emeralds, sapphires, and bespoke heirloom masterworks crafted at the pinnacle of French Haute Joaillerie.",
  keywords: [
    "High Jewellery",
    "Haute Joaillerie",
    "Diamond Necklaces",
    "Luxury Rings",
    "Place Vendôme Paris",
    "Bespoke Fine Jewellery",
  ],
  openGraph: {
    title: "MAISON VENDÔME | Haute Joaillerie Paris",
    description: "TIMELESS BEAUTY. ETERNAL ELEGANCE. High jewellery masterworks.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cinzel.variable} ${montserrat.variable} dark`}
    >
      <body className="min-h-screen bg-[#000000] text-white font-sans antialiased selection:bg-[#BFC3C8] selection:text-black">
        <Providers>
          <CustomCursor />
          <Suspense fallback={null}>
            <ScrollToTopOnNav />
          </Suspense>
          {children}
          <CartDrawer />
          <QuickViewModal />
        </Providers>
      </body>
    </html>
  );
}
