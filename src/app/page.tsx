import { Header } from "@/components/navigation/Header";
import { SpoiledHeroBanner } from "@/components/home/SpoiledHeroBanner";
import { CategoryPillBar } from "@/components/home/CategoryPillBar";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { NewArrivalsSection } from "@/components/home/NewArrivalsSection";
import { ShopTheLookReels } from "@/components/home/ShopTheLookReels";
import { CuratedDropsSection } from "@/components/home/CuratedDropsSection";
import { AtelierCollectionBanner } from "@/components/home/AtelierCollectionBanner";
import { SpoiledFooter } from "@/components/navigation/SpoiledFooter";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#000000] text-white selection:bg-white selection:text-black animate-page-enter">
      {/* 1. Full-Width Sticky Top Navigation Bar */}
      <Header />

      {/* 2. Full-Width Hero Presentation Banner */}
      <SpoiledHeroBanner />

      {/* 3. Horizontal Category Navigation Pills */}
      <CategoryPillBar />

      {/* 4. Best Sellers: Immediate 2-col Mobile / 4-col Desktop Product Grid */}
      <BestSellersSection />

      {/* 5. New Arrivals */}
      <NewArrivalsSection />

      {/* 7. Shop The Look: Visual Lookbook Cards with Quick View */}
      <ShopTheLookReels />

      {/* 8. Curated Drops: Pendents & Chains + Signature Rings Showcases */}
      <CuratedDropsSection />

      {/* 9. Single High-Impact Atelier Showcase Banner directly linking to /shop */}
      <AtelierCollectionBanner />

      {/* 10. Rounded Container Footer with Mobile Accordions */}
      <SpoiledFooter />
    </main>
  );
}
