import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  : undefined;

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Abricot – Gestion de projets", template: "%s | Abricot" },
  description:
    "Abricot : gérez vos projets et vos tâches en équipe, avec génération de tâches assistée par IA.",
  applicationName: "Abricot",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Abricot",
    title: "Abricot – Gestion de projets",
    description:
      "Gérez vos projets et vos tâches en équipe, avec génération de tâches assistée par IA.",
    images: [{ url: "/images/login-page.jpg", width: 1600, height: 1067 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#A23E00",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
