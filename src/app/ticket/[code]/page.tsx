import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { TicketPreviewClient } from "@/components/TicketPreviewClient";

export function generateStaticParams() {
  return [
    { code: "demo" },
    { code: "EFD-2027-0148" },
    { code: "EFD-2027-0092" },
    { code: "EFD-2027-0031" },
  ];
}

async function TicketPageContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <TicketPreviewClient codeParam={code} />;
}

export default function TicketPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div
              className="py-16 text-center text-base"
              style={{
                backgroundColor: "var(--bg-greige)",
                color: "var(--ink-dark)",
              }}
            >
              Chargement du billet…
            </div>
          }
        >
          <TicketPageContent params={params} />
        </Suspense>
      </main>
      <InfoAndFooter />
    </>
  );
}
