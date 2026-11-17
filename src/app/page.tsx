import { Header } from "@/components/navigation/Header";
import { SpoiledHeroBanner } from "@/components/home/SpoiledHeroBanner";
import { CategoryPillBar } from "@/components/home/CategoryPillBar";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { CustomerVideoReviewsSection } from "@/components/home/CustomerVideoReviewsSection";
import { ShopTheLookReels } from "@/components/home/ShopTheLookReels";
import { EditorialEditsSection } from "@/components/home/EditorialEditsSection";
import { NewArrivalsSection } from "@/components/home/NewArrivalsSection";
import { SpoiledFooter } from "@/components/navigation/SpoiledFooter";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#000000] text-white selection:bg-white selection:text-black">
      {/* 1. Full-Width Sticky Top Navigation Bar (Phone view: Menu, clean logo, bag; Desktop: full luxury actions) */}
      <Header />

      {/* 2. Full-Width Hero Presentation Banner with Carousel & Promo Badge */}
      <SpoiledHeroBanner />

      {/* 3. Horizontal Category Navigation Pills */}
      <CategoryPillBar />

      {/* 4. Best Sellers: Immediate 2-col Mobile / 4-col Desktop Product Grid */}
      <BestSellersSection />

      {/* 5. Customer Stories & Video Reviews (Shorts 9:16 Reels Format with Verified Appraisals) */}
      <CustomerVideoReviewsSection />

      {/* 6. Shop The Look: Shoppable Vertical Video Reels */}
      <ShopTheLookReels />

      {/* 7. Explore The Edits: Narrative-driven Lookbook Stories */}
      <EditorialEditsSection />

      {/* 8. New Arrivals: Curated Masterworks */}
      <NewArrivalsSection />

      {/* 9. Rounded Container Footer with Mobile Accordions */}
      <SpoiledFooter />
    </main>
  );
}
