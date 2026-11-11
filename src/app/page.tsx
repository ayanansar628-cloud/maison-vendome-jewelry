import { Header } from "@/components/navigation/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { JewelleryMacroSection } from "@/components/home/JewelleryMacroSection";
import { Layered3DShowcase } from "@/components/home/Layered3DShowcase";
import { Jewellery3DStudioSection } from "@/components/home/Jewellery3DStudioSection";
import { LifestyleModelSection } from "@/components/home/LifestyleModelSection";
import { DirectionalScrollStory } from "@/components/home/DirectionalScrollStory";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { CuratedProductGrid } from "@/components/home/CuratedProductGrid";
import { CustomerReviewsSection } from "@/components/reviews/CustomerReviewsSection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { VipConciergeSection } from "@/components/home/VipConciergeSection";
import { Footer } from "@/components/navigation/Footer";
import { DiamondSparkles } from "@/components/ui/DiamondSparkles";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#050505] text-white overflow-hidden">
      <DiamondSparkles density={30} />
      <Header />
      <HeroSection />
      <div id="macro-experience">
        <JewelleryMacroSection />
      </div>
      <Layered3DShowcase />
      <Jewellery3DStudioSection />
      <LifestyleModelSection />
      <DirectionalScrollStory />
      <CategoriesSection />
      <SignatureShowcase />
      <CuratedProductGrid />
      <CustomerReviewsSection />
      <BrandStorySection />
      <VipConciergeSection />
      <Footer />
    </main>
  );
}
