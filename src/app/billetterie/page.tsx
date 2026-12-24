import { SiteHeader } from "@/components/SiteHeader";
import { TicketingSection } from "@/components/TicketingSection";
import { InfoAndFooter } from "@/components/InfoAndFooter";

export default function BilletteriePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <TicketingSection />
      </main>
      <InfoAndFooter />
    </>
  );
}
