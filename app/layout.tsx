import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Familjen_Grotesk, Literata } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { LogoMark, WeaveBand } from "@/components/Brand";
import { IconCalendar, IconSliders } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { ServiceWorkerRegister } from "@/components/OfflineTools";

// Titres et interface : la police du logo
const display = Familjen_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
});

// Versets : une police de livre, en italique
const serif = Literata({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});

// Texte de lecture : conçue pour être très lisible (aussi pour les personnes âgées)
const text = Atkinson_Hyperlegible_Next({
  variable: "--font-text",
  subsets: ["latin", "latin-ext"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Teny iray avy amin'ny Tompo · Une parole du Seigneur",
    template: "%s · Teny iray avy amin'ny Tompo",
  },
  description:
    "Andinin-teny sy toriteny fohy isan'andro. Un verset et une courte méditation chaque jour de l'année, en malagasy et en français.",
  applicationName: "Teny iray avy amin'ny Tompo",
  appleWebApp: {
    capable: true,
    title: "Teny iray",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Applique la langue choisie avant l'affichage (évite le clignotement)
// et le thème : clair par défaut, sombre seulement si choisi dans Réglages
const langScript = `try{var l=localStorage.getItem('lang');document.documentElement.dataset.lang=(l==='fr'||l==='both')?l:'mg';if(localStorage.getItem('theme')==='dark'){document.documentElement.dataset.theme='dark';document.addEventListener('DOMContentLoaded',function(){var m=document.querySelector('meta[name=theme-color]');if(m)m.content='#0e1430'})}}catch(e){document.documentElement.dataset.lang='mg'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mg" data-lang="mg" className={`${display.variable} ${serif.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body>
        <header className="site-header">
          <div className="site-header-row">
            <Link href="/" prefetch={false} className="brand" aria-label="Teny iray — Anio / Aujourd'hui">
              <LogoMark size={23} />
              <span className="brand-text">Teny iray</span>
            </Link>
            <div className="head-actions">
              <LangSwitch />
              <Link href="/calendrier" prefetch={false} className="icon-btn" aria-label="Tetiandro / Calendrier">
                <IconCalendar />
              </Link>
              <Link href="/reglages" prefetch={false} className="icon-btn" aria-label="Fikirakirana / Réglages">
                <IconSliders />
              </Link>
            </div>
          </div>
          <WeaveBand />
        </header>

        <main className="site-main">{children}</main>

        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
