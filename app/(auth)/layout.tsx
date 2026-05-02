import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm lg:grid-cols-[0.95fr_1.05fr]">
        <section className="hidden border-r border-gray-200 bg-brand-700 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white font-bold text-brand-700">
              F
            </div>
            <span className="text-lg font-semibold">Finance Planner</span>
          </Link>

          <div className="max-w-sm">
            <p className="text-3xl font-bold leading-tight">
              Masuk ke ruang kerja finansial kamu.
            </p>
            <p className="mt-4 text-sm leading-6 text-brand-50">
              Profil, transaksi, forecast, dan AI Coach tetap tersinkron di satu tempat.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-brand-50">
            <ShieldCheck className="h-5 w-5" />
            Data pengguna dibatasi dengan Supabase RLS.
          </div>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-10">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-600 font-bold text-white">
                F
              </div>
              <span className="text-lg font-semibold">Finance Planner</span>
            </Link>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
