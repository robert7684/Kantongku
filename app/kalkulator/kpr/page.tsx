import type { Metadata } from "next";
import { KPRSimulator } from "@/components/finance/KPRSimulator";
import { InContentAd } from "@/components/ads/BannerAd";

export const metadata: Metadata = {
  title: "Kalkulator KPR 2025 — Simulasi Cicilan Rumah",
  description:
    "Hitung cicilan KPR, DP, dan kemampuan bayar (DTI) berdasarkan harga rumah, tenor, & bunga bank. Gratis & instan.",
  alternates: { canonical: "/kalkulator/kpr" },
};

export default function KalkulatorKPRPage() {
  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Kalkulator KPR 2025</h1>
        <p className="mt-2 text-gray-600">
          Simulasikan cicilan KPR rumah idamanmu. Hitung DP, plafon, total bunga, dan rasio
          cicilan terhadap penghasilan (DTI).
        </p>
      </header>

      <KPRSimulator monthlyIncome={0} />

      <InContentAd />

      <section className="prose prose-sm max-w-none rounded-xl border border-gray-200 bg-white p-6">
        <h2>Cara membaca hasil simulasi KPR</h2>
        <p>
          <strong>DTI (Debt-to-Income) ratio</strong> adalah rasio cicilan bulanan terhadap
          penghasilan. Bank Indonesia merekomendasikan DTI di bawah 30%. Di atas 40% biasanya
          ditolak bank atau dianggap berisiko tinggi.
        </p>
        <h3>Tips KPR untuk pekerja Indonesia</h3>
        <ul>
          <li>Siapkan DP minimal 20% — semakin besar DP, makin ringan cicilan.</li>
          <li>Pilih tenor terpendek yang masih mampu kamu bayar.</li>
          <li>Bandingkan minimal 3 bank (KPR konvensional vs syariah).</li>
          <li>Pastikan ada dana darurat 3-6x cicilan sebelum akad.</li>
        </ul>
        <p className="text-xs text-gray-500">
          Konten ini bersifat edukasi, bukan saran investasi atau penawaran kredit. Suku bunga
          aktual dapat berbeda antar bank.
        </p>
      </section>
    </article>
  );
}
