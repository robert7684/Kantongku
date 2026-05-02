import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer & Edukasi Keuangan",
  description: "Disclaimer penggunaan AI Finance Planner.",
};

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 prose prose-sm">
      <h1>Disclaimer</h1>
      <p>
        AI Finance Planner adalah <strong>alat edukasi keuangan</strong>, bukan platform
        advisory yang memerlukan lisensi OJK. Seluruh output AI bersifat saran umum dan
        tidak memperhitungkan situasi personal yang spesifik.
      </p>
      <ul>
        <li>Semua konten edukasi keuangan, bukan saran investasi resmi.</li>
        <li>
          Untuk keputusan finansial penting (KPR, pensiun, investasi besar), konsultasikan
          dengan perencana keuangan bersertifikat (CFP).
        </li>
        <li>Data keuangan dienkripsi dan tidak pernah dijual ke pihak ketiga.</li>
        <li>
          Referral produk keuangan diberi label jelas: &quot;Rekomendasi berbayar&quot;.
        </li>
      </ul>
    </main>
  );
}
