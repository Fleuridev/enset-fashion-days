import type { Metadata, Viewport } from "next";
import { StaffPwaShell } from "@/components/StaffPwaShell";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090807",
};

export const metadata: Metadata = {
  title: "EFD Staff · Contrôle & Administration",
  description:
    "Application terrain PWA pour le contrôle des entrées et la supervision ENSET Fashion Days.",
  manifest: "/staff-manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
  },
  appleWebApp: {
    capable: true,
    title: "EFD Staff",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/staff-192.png",
    apple: "/icons/staff-180.png",
  },
};

export default function StaffLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <StaffPwaShell>{children}</StaffPwaShell>;
}
