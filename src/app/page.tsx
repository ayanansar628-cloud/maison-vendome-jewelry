import { Header } from "@/components/navigation/Header";
import { SpoiledHeroBanner } from "@/components/home/SpoiledHeroBanner";
import { CategoryPillBar } from "@/components/home/CategoryPillBar";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { ShopTheLookReels } from "@/components/home/ShopTheLookReels";
import { EditorialEditsSection } from "@/components/home/EditorialEditsSection";
import { NewArrivalsSection } from "@/components/home/NewArrivalsSection";
import { SpoiledFooter } from "@/components/navigation/SpoiledFooter";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#000000] text-white selection:bg-white selection:text-black">
      {/* 1. Full-Width Sticky Top Navigation Bar (Spoiled Duckie Style) */}
      <Header />

      {/* 2. Full-Width Hero Presentation Banner with Carousel & Promo Badge */}
      <SpoiledHeroBanner />

      {/* 3. Horizontal Category Navigation Pills */}
      <CategoryPillBar />

      {/* 4. Best Sellers: Immediate 2-col Mobile / 4-col Desktop Product Grid */}
      <BestSellersSection />

      {/* 5. Shop The Look: Shoppable Vertical Video Reels */}
      <ShopTheLookReels />

      {/* 6. Explore The Edits: Narrative-driven Lookbook Stories */}
      <EditorialEditsSection />

      {/* 7. New Arrivals: Curated Masterworks */}
      <NewArrivalsSection />

      {/* 8. Rounded Container Footer with Mobile Accordions */}
      <SpoiledFooter />
    </main>
  );
}
