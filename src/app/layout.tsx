import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Cinzel, Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { TouchZoomGuard } from "@/components/ui/TouchZoomGuard";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://bruin.co.in"),
  title: "BRUIN | Ice Out The Ordinary — Streetwear & Luxury Jewellery",
  description:
    "Discover BRUIN — Ice Out The Ordinary. Shop gothic rings, iced-out pendants & chains, bracelets, ear accessories, caps, belts, and exclusive drops across India.",
  keywords: [
    "BRUIN",
    "Ice Out The Ordinary",
    "Gothic Rings India",
    "Silver Pendant Chains",
    "Streetwear Jewellery",
    "Bracelets",
    "Ear Accessories",
    "Bruin Jewellery",
  ],
  verification: {
    google: "ZVbd_K4K1u9DABy2n9uQ4P6vIV-EKDvtd-PVl_JXvFY",
  },
  openGraph: {
    title: "BRUIN | Ice Out The Ordinary",
    description: "Ice Out The Ordinary. Bold rings, pendants, chains, and luxury streetwear accessories.",
    url: "https://bruin.co.in",
    siteName: "BRUIN",
    type: "website",
    locale: "en_IN",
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
      <head>
        <link rel="preconnect" href="https://checkout.razorpay.com" />
        <link rel="preconnect" href="https://api.razorpay.com" />
        <link rel="dns-prefetch" href="https://checkout.razorpay.com" />
      </head>
      <body className="min-h-screen bg-[#000000] text-white font-sans antialiased selection:bg-[#BFC3C8] selection:text-black">
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
        <Providers>
          <TouchZoomGuard />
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
