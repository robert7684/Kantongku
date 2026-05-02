import type { Metadata } from "next";
import { RetirementSimulator } from "@/components/finance/RetirementSimulator";
import { InContentAd } from "@/components/ads/BannerAd";

export const metadata: Metadata = {
  title: "Simulasi Pensiun Dini — Berapa yang Harus Ditabung?",
  description:
    "Hitung berapa yang harus diinvestasikan tiap bulan untuk pensiun nyaman dengan asumsi inflasi 6% dan return 8%.",
  alternates: { canonical: "/kalkulator/pensiun" },
};

export default function PensiunPage() {
  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Simulasi Pensiun</h1>
        <p className="mt-2 text-gray-600">
          Tahu nominal pasti yang harus diinvestasikan tiap bulan agar pensiun nyaman tanpa
          merepotkan anak.
        </p>
      </header>

      <RetirementSimulator monthlyIncome={0} monthlyExpenses={5_000_000} />

      <InContentAd />

      <section className="prose prose-sm max-w-none rounded-xl border border-gray-200 bg-white p-6">
        <h2>Asumsi yang dipakai</h2>
        <ul>
          <li>Inflasi tahunan: 6% (rata-rata Indonesia 10 tahun terakhir)</li>
          <li>Return investasi: 8% per tahun (gabungan reksa dana saham & obligasi)</li>
          <li>Ekspektasi hidup: 75 tahun</li>
          <li>Pengeluaran saat pensiun = pengeluaran saat ini × inflasi</li>
        </ul>
        <h3>Cara mempercepat target pensiun</h3>
        <ul>
          <li>Mulai sedini mungkin — efek bunga berbunga (compounding) sangat kuat.</li>
          <li>Naikkan kontribusi bulanan setiap kali gaji naik.</li>
          <li>Diversifikasi: kombinasi reksa dana, saham, properti.</li>
          <li>Jangan tarik investasi pensiun untuk kebutuhan jangka pendek.</li>
        </ul>
        <p className="text-xs text-gray-500">
          Kalkulator ini hanya untuk edukasi. Konsultasikan dengan perencana keuangan
          bersertifikat (CFP) untuk strategi pensiun personal.
        </p>
      </section>
    </article>
  );
}
