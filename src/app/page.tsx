import { Header } from "@/components/navigation/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { AnnouncementBar } from "@/components/navigation/AnnouncementBar";
import { ImmersivePortalScroll } from "@/components/home/ImmersivePortalScroll";
import { JewelleryMacroSection } from "@/components/home/JewelleryMacroSection";
import { Layered3DShowcase } from "@/components/home/Layered3DShowcase";
import { KineticEditorialScroll } from "@/components/home/KineticEditorialScroll";
import { DirectionalScrollStory } from "@/components/home/DirectionalScrollStory";
import { CinematicVideoPortal } from "@/components/home/CinematicVideoPortal";
import { EditorialEditsSection } from "@/components/home/EditorialEditsSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { CuratedProductGrid } from "@/components/home/CuratedProductGrid";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { VipConciergeSection } from "@/components/home/VipConciergeSection";
import { Footer } from "@/components/navigation/Footer";
import { GenZInteractiveAtmosphere } from "@/components/home/GenZInteractiveAtmosphere";
import { MobileHomePage } from "@/components/mobile/MobileHomePage";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#000000] text-white overflow-hidden selection:bg-white selection:text-black">
      {/* Gen-Z Interactive Floating Atmosphere (Specular Spheres & Magnetic Cursor Aura - Desktop only) */}
      <div className="hidden md:block">
        <GenZInteractiveAtmosphere />
      </div>

      {/* Floating Glassmorphic Pill Navigation Header */}
      <Header />

      {/* HERO EXPERIENCE: Desktop Video Hero (>= md) + Touch-Swipe Jewellery Reel (< md) */}
      <div className="hidden md:block">
        <HeroSection />
      </div>

      <div className="block md:hidden">
        <MobileHomePage />
      </div>

      {/* UNIFIED LUXURY EXPERIENCE: All 12 Sections & Animations Shared Across Desktop & Mobile */}
      {/* Floating Glassmorphic Pill Announcement Marquee */}
      <AnnouncementBar />

      {/* The Fine Jewellery Masterpiece Catalogue Grid (Immediate Product Access on First Scroll) */}
      <CuratedProductGrid />

      {/* 3D Haute Joaillerie Virtual Showroom (3 Levitating Pedestals & Mouse Parallax) */}
      <ImmersivePortalScroll />

      {/* 58 Facet Optical Analysis & Macro Gemology */}
      <JewelleryMacroSection />

      {/* Benchmark 3D Layered Collection Showcase (Strictly Preserved) */}
      <Layered3DShowcase />

      {/* Gen-Z Kinetic Editorial Typography & 3D Depth Zoom (Floating Bubble Words) */}
      <KineticEditorialScroll />

      {/* Multi-Directional Kinetic Storytelling (Emerald, Ring & Articulated Platinum) */}
      <DirectionalScrollStory />

      {/* 5 Masterwork Film Chapters & Expanding Video Portal Suite */}
      <CinematicVideoPortal />

      {/* Explore the Edits: Narrative-driven Lookbook Cards (Spoiled Duckie Style) */}
      <EditorialEditsSection />

      {/* Curated Collection Categories with Count & French Heritage Titles */}
      <CategoriesSection />

      {/* Signature Masterwork Spotlight Showcase */}
      <SignatureShowcase />

      {/* 1894 Place Vendôme Atelier Heritage & Savoir-Faire */}
      <BrandStorySection />

      {/* VIP Private Concierge & Bespoke Salon Commission */}
      <VipConciergeSection />

      {/* Brand Footer */}
      <Footer />
    </main>
  );
}
