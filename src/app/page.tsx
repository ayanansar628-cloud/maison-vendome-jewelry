import { Header } from "@/components/navigation/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { ScrollStorytelling } from "@/components/home/ScrollStorytelling";
import { Layered3DShowcase } from "@/components/home/Layered3DShowcase";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { CuratedProductGrid } from "@/components/home/CuratedProductGrid";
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
      <ScrollStorytelling />
      <Layered3DShowcase />
      <CategoriesSection />
      <SignatureShowcase />
      <CuratedProductGrid />
      <BrandStorySection />
      <VipConciergeSection />
      <Footer />
    </main>
  );
}
