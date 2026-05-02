import type { Metadata } from "next";
import { EmergencyFundClient } from "./EmergencyFundClient";
import { InContentAd } from "@/components/ads/BannerAd";

export const metadata: Metadata = {
  title: "Berapa Dana Darurat yang Ideal? Kalkulator Otomatis",
  description:
    "Hitung jumlah dana darurat ideal kamu — 3, 6, atau 9 bulan pengeluaran sesuai jumlah tanggungan keluarga.",
  alternates: { canonical: "/kalkulator/dana-darurat" },
};

export default function DanaDaruratPage() {
  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Kalkulator Dana Darurat</h1>
        <p className="mt-2 text-gray-600">
          Berapa idealnya simpanan dana darurat? Tergantung pengeluaran dan jumlah tanggungan.
        </p>
      </header>

      <EmergencyFundClient />

      <InContentAd />

      <section className="prose prose-sm max-w-none rounded-xl border border-gray-200 bg-white p-6">
        <h2>Apa itu dana darurat?</h2>
        <p>
          Dana darurat adalah simpanan untuk menutup pengeluaran saat ada situasi tak terduga
          (kehilangan pekerjaan, sakit, kerusakan rumah). Dana ini tidak untuk investasi —
          fokus pada likuiditas (mudah dicairkan).
        </p>
        <h3>Aturan umum</h3>
        <ul>
          <li>
            <strong>Lajang</strong>: 3x pengeluaran bulanan
          </li>
          <li>
            <strong>Menikah / 1-2 tanggungan</strong>: 6x pengeluaran bulanan
          </li>
          <li>
            <strong>Lebih dari 2 tanggungan / wiraswasta</strong>: 9-12x pengeluaran bulanan
          </li>
        </ul>
        <h3>Disimpan di mana?</h3>
        <ul>
          <li>Tabungan biasa atau bank digital (sebagian)</li>
          <li>Reksa dana pasar uang (sebagian, untuk dapat return tipis)</li>
          <li>Hindari deposito jangka panjang atau saham</li>
        </ul>
        <p className="text-xs text-gray-500">Edukasi keuangan, bukan saran investasi resmi.</p>
      </section>
    </article>
  );
}
