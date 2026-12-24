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
  title: "BRUIN | Stylish & Affordable Artificial Jewellery India (₹99–₹499)",
  description:
    "Shop BRUIN — India's stylish, budget-friendly artificial & fashion jewellery store. Anti-tarnish rings, layered chains, pendants, bracelets, ear accessories, keychains, and eyewear from ₹99 to ₹499 with nationwide shipping & Partial COD.",
  keywords: [
    "BRUIN",
    "BRUIN Jewellery",
    "Artificial Jewellery India",
    "Affordable Fashion Jewellery",
    "Anti Tarnish Rings India",
    "Fashion Pendant Chains",
    "Streetwear Jewellery India",
    "Budget Friendly Bracelets and Earrings",
  ],
  verification: {
    google: "ZVbd_K4K1u9DABy2n9uQ4P6vIV-EKDvtd-PVl_JXvFY",
  },
  openGraph: {
    title: "BRUIN | Stylish & Affordable Artificial Jewellery India",
    description:
      "Affordable everyday anti-tarnish fashion jewellery from ₹99 to ₹499 — rings, pendant chains, bracelets, ear drops & eyewear delivered across India.",
    url: "https://bruin.co.in",
    siteName: "BRUIN",
    type: "website",
    locale: "en_IN",
  },
};

const STORE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "BRUIN",
  alternateName: "BRUIN Artificial Jewellery",
  url: "https://bruin.co.in",
  logo: "https://bruin.co.in/images/bruin-logo.png",
  description:
    "BRUIN is an Indian affordable artificial and fashion jewellery brand offering stylish anti-tarnish 316L stainless steel rings, pendant chains, bracelets, ear accessories, keychains, and eyewear from ₹99 to ₹499.",
  priceRange: "₹99 - ₹499",
  currenciesAccepted: "INR",
  areaServed: "IN",
  telephone: "+91-8829015069",
  sameAs: ["https://bruin.co.in"],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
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
