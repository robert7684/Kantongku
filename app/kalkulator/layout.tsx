import Link from "next/link";

export default function KalkulatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
              F
            </div>
            <span className="font-semibold">Finance Planner</span>
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/kalkulator/kpr" className="text-gray-600 hover:text-brand-700">
              KPR
            </Link>
            <Link href="/kalkulator/dana-darurat" className="text-gray-600 hover:text-brand-700">
              Dana Darurat
            </Link>
            <Link href="/kalkulator/pensiun" className="text-gray-600 hover:text-brand-700">
              Pensiun
            </Link>
            <Link href="/login" className="font-medium text-brand-700">
              Masuk
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4 md:p-8">{children}</main>
    </div>
  );
}
