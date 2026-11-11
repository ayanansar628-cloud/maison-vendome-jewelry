import { Header } from "@/components/navigation/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { ImmersivePortalScroll } from "@/components/home/ImmersivePortalScroll";
import { Jewellery3DStudioSection } from "@/components/home/Jewellery3DStudioSection";
import { JewelleryMacroSection } from "@/components/home/JewelleryMacroSection";
import { Layered3DShowcase } from "@/components/home/Layered3DShowcase";
import { LifestyleModelSection } from "@/components/home/LifestyleModelSection";
import { DirectionalScrollStory } from "@/components/home/DirectionalScrollStory";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { CuratedProductGrid } from "@/components/home/CuratedProductGrid";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { VipConciergeSection } from "@/components/home/VipConciergeSection";
import { Footer } from "@/components/navigation/Footer";
import { DiamondSparkles } from "@/components/ui/DiamondSparkles";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#000000] text-white overflow-hidden">
      <DiamondSparkles density={20} />
      <Header />
      <div className="pt-[100px]">
        <HeroSection />
        <ImmersivePortalScroll />
        <Jewellery3DStudioSection />
        <JewelleryMacroSection />
        <Layered3DShowcase />
        <LifestyleModelSection />
        <DirectionalScrollStory />
        <CategoriesSection />
        <SignatureShowcase />
        <CuratedProductGrid />
        <BrandStorySection />
        <VipConciergeSection />
      </div>
      <Footer />
    </main>
  );
}
