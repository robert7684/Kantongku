import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi & keamanan data AI Finance Planner.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 prose prose-sm">
      <h1>Kebijakan Privasi</h1>
      <p>Berlaku efektif per peluncuran produk.</p>

      <h2>Data yang dikumpulkan</h2>
      <ul>
        <li>Email & password (untuk autentikasi)</li>
        <li>Profil keuangan (income, expense, aset, utang) — opsional</li>
        <li>Transaksi yang kamu input manual</li>
        <li>Riwayat chat dengan AI Coach</li>
        <li>Data analytics anonim (Google Analytics, Vercel Analytics)</li>
      </ul>

      <h2>Penggunaan data</h2>
      <ul>
        <li>Menyediakan analisis kesehatan keuangan personal</li>
        <li>Mengirim pertanyaan ke Gemini API untuk dijawab AI Coach</li>
        <li>Tracking iklan AdSense (anonim, agregat)</li>
      </ul>

      <h2>Yang tidak kami lakukan</h2>
      <ul>
        <li>❌ Tidak menjual data pribadi ke pihak ketiga</li>
        <li>❌ Tidak melakukan profiling untuk advertising mendalam</li>
        <li>❌ Tidak membagikan data keuangan ke mitra referral tanpa persetujuan</li>
      </ul>

      <h2>Hak kamu</h2>
      <ul>
        <li>Hak akses, koreksi, dan penghapusan data — kirim ke privacy@aifinanceplanner.id</li>
        <li>Cabut izin kapan saja dengan menghapus akun di pengaturan</li>
      </ul>
    </main>
  );
}
