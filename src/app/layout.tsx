import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope, Syne } from "next/font/google";
import "./globals.css";

const syneDisplay = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const bodoniEditorial = Bodoni_Moda({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const manropeBody = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "ENSET FASHION DAYS · TOME 1 — Cosmogonie Noir",
  description:
    "Événement mode et gala de la filière MM-V (ENSET Lokossa). Cosmogonie Noir — « L’Afrique n’est pas un costume ». Les 26 et 27 février 2027 à Lokossa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${syneDisplay.variable} ${bodoniEditorial.variable} ${manropeBody.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
