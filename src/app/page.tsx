import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ProgramSection } from "@/components/ProgramSection";
import { GallerySection } from "@/components/GallerySection";
import { TombolaSection } from "@/components/TombolaSection";
import { TicketingSection } from "@/components/TicketingSection";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { FloatingTicketCta } from "@/components/FloatingTicketCta";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <AboutSection />
        <ProgramSection />
        <GallerySection />
        <TombolaSection />
        <TicketingSection />
      </main>
      <InfoAndFooter />
      <FloatingTicketCta />
    </>
  );
}
