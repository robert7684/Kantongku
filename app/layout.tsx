import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://aifinanceplanner.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AI Finance Planner Indonesia — Perencana Keuangan Gratis",
    template: "%s | AI Finance Planner",
  },
  description:
    "Cek skor kesehatan keuanganmu, simulasi KPR & pensiun, dan ngobrol bareng AI Coach. Gratis, didesain untuk pasar Indonesia.",
  keywords: [
    "perencana keuangan",
    "AI keuangan",
    "kalkulator KPR",
    "dana darurat",
    "simulasi pensiun",
    "edukasi keuangan Indonesia",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    title: "AI Finance Planner Indonesia",
    description:
      "Perencana keuangan AI gratis untuk pasar Indonesia. Cek skor, simulasi KPR & pensiun, AI Coach.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="id">
      <head>
        {adsenseId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', { anonymize_ip: true });`}
            </Script>
          </>
        )}
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
