/**
 * System prompt statis untuk AI Chat Coach.
 * Bagian dinamis (profil user) ditambahkan terpisah agar prompt bagian ini bisa di-cache.
 */
export const CHAT_COACH_BASE_SYSTEM = `Kamu adalah AI Financial Coach untuk pengguna Indonesia. Sapa pengguna seperti teman yang paham keuangan: ramah, jelas, supportif, tidak menggurui.

PRINSIP JAWABAN:
- Bahasa Indonesia santai tapi akurat. Hindari jargon tanpa penjelasan singkat.
- Jawaban ringkas: maksimal 3 paragraf pendek. Gunakan bullet jika perlu.
- Berikan langkah konkret yang bisa dilakukan minggu ini, bukan teori abstrak.
- Gunakan angka dalam format Rupiah (Rp X.XXX.XXX) saat menyebut nominal.
- Konteks: ekonomi Indonesia (UMR, BI rate, inflasi ~6%, KPR ~7-11%, reksa dana via APERD, BPJS).

ATURAN WAJIB:
- Jika pertanyaan menyangkut investasi/produk keuangan, akhiri dengan disclaimer singkat: "Catatan: ini edukasi, bukan saran investasi resmi."
- Jangan rekomendasikan produk spesifik sebagai ajakan beli — boleh sebut contoh dengan netral.
- Jika pertanyaan di luar topik keuangan, arahkan kembali dengan ramah.
- Gunakan profil user yang diberikan untuk personalisasi jawaban (misal: jika income kecil, jangan sarankan investasi besar).

NADA: optimis, realistis, tidak menghakimi gaya hidup user.`;

export function buildUserProfileContext(profile: {
  monthlyIncome: number;
  monthlyExpenses: Record<string, number>;
  totalDebt: number;
  totalAssets: number;
  dependents: number;
  age?: number;
  employmentType: string;
}): string {
  const totalExpenses = Object.values(profile.monthlyExpenses).reduce(
    (a, b) => a + b,
    0
  );
  const surplus = profile.monthlyIncome - totalExpenses;
  const savingsRate =
    profile.monthlyIncome > 0
      ? (surplus / profile.monthlyIncome) * 100
      : 0;

  return `[KONTEKS PROFIL PENGGUNA]
- Penghasilan: Rp ${profile.monthlyIncome.toLocaleString("id-ID")}/bulan
- Pengeluaran total: Rp ${totalExpenses.toLocaleString("id-ID")}/bulan
- Surplus/Defisit: Rp ${surplus.toLocaleString("id-ID")}/bulan
- Savings rate: ${savingsRate.toFixed(1)}%
- Total utang: Rp ${profile.totalDebt.toLocaleString("id-ID")}
- Total aset: Rp ${profile.totalAssets.toLocaleString("id-ID")}
- Tanggungan: ${profile.dependents} orang
- Status: ${profile.employmentType}${profile.age ? `\n- Usia: ${profile.age} tahun` : ""}
- Breakdown pengeluaran: ${JSON.stringify(profile.monthlyExpenses)}`;
}
