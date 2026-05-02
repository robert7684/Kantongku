import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Calculator,
  HeartPulse,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-brand-50/30 to-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">
            F
          </div>
          <span className="font-semibold">Finance Planner</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-brand-700">
            Masuk
          </Link>
          <Link href="/register">
            <Button size="sm">Mulai Gratis</Button>
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-12 pt-10 text-center md:pt-20">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
          <Sparkles className="h-3 w-3" />
          Gratis untuk semua, untuk pasar Indonesia
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
          Perencana keuangan AI <br />
          yang ngerti dompet orang Indonesia
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">
          Cek skor kesehatan keuanganmu, simulasi KPR & pensiun, dan ngobrol bareng AI Coach.
          Tanpa biaya konsultan keuangan, langsung dari ponsel.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/register">
            <Button size="lg">Cek Skor Keuanganku</Button>
          </Link>
          <Link href="/kalkulator/kpr">
            <Button size="lg" variant="outline">
              Coba Kalkulator KPR
            </Button>
          </Link>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          Tanpa kartu kredit · Data terenkripsi · Hanya butuh 5 menit
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <Feature
          icon={HeartPulse}
          title="Skor Kesehatan Keuangan"
          desc="Visual gauge 0–100 dengan breakdown cashflow, dana darurat, utang, dan savings rate."
        />
        <Feature
          icon={Calculator}
          title="Simulasi KPR & Pensiun"
          desc="Hitung cicilan, DTI, kebutuhan dana pensiun, dan timeline menabung DP."
        />
        <Feature
          icon={Target}
          title="Goal Planning"
          desc="Bikin target liburan, menikah, atau dana pendidikan dengan timeline yang realistis."
        />
        <Feature
          icon={MessageCircle}
          title="AI Coach 24/7"
          desc="Tanya apa saja seputar keuangan personal. Jawaban dipersonalisasi sesuai profilmu."
        />
        <Feature
          icon={ShieldCheck}
          title="Edukasi, Bukan Advisory"
          desc="Konten netral, tidak ada produk yang dipaksa. Setiap rekomendasi diberi disclaimer."
        />
        <Feature
          icon={Sparkles}
          title="Gratis Selamanya"
          desc="Didanai iklan Google AdSense yang tidak mengganggu, bukan dari biaya berlangganan."
        />
      </section>

      <section className="bg-brand-600 py-16 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-bold">Mulai dari yang sederhana hari ini</h2>
          <p className="mt-3 text-brand-100">
            5 menit untuk input profil, dapat insight AI yang biasanya cuma diakses lewat
            perencana keuangan bersertifikat.
          </p>
          <Link href="/register">
            <Button size="lg" className="mt-6 bg-white text-brand-700 hover:bg-brand-50">
              Daftar Gratis Sekarang
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-sm text-gray-500 md:flex-row">
          <p>© {new Date().getFullYear()} AI Finance Planner Indonesia</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-gray-700">
              Privasi
            </Link>
            <Link href="/disclaimer" className="hover:text-gray-700">
              Disclaimer
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Feature({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-600">{desc}</p>
    </div>
  );
}
