# AI Finance Planner Indonesia

Web app perencana keuangan AI untuk pasar Indonesia. Stack utama:

- Next.js 14 App Router
- Supabase Postgres, Auth, RLS, dan Edge Functions
- Gemini API untuk analisis dan chat AI
- Google AdSense dan referral

## Quick Start

```powershell
npm install
copy .env.example .env.local
npx supabase db push
npm run dev
```

Isi environment utama:

- `GEMINI_API_KEY`
- `GEMINI_MODEL` contoh `gemini-2.5-flash`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_URL` untuk Edge Function
- `RECALC_WEEKLY_SCORES_SECRET` untuk proteksi cron mingguan

## Fitur

- Dashboard skor kesehatan keuangan
- Profil cashflow bulanan
- Halaman transaksi harian di `/transaksi`
- Sinkronisasi transaksi bulan berjalan ke `financial_profiles`
- AI analysis dan AI Coach memakai Gemini
- Supabase Edge Function `recalc-weekly-scores` untuk recalc skor mingguan

## Struktur Penting

```text
app/(dashboard)/transaksi/          input cashflow harian
app/api/ai/analyze/                 analisis Gemini non-streaming
app/api/ai/chat/                    chat Gemini streaming SSE
lib/ai/gemini.ts                    wrapper Gemini untuk Next.js
lib/ai/gemini-core.ts               helper Gemini shared runtime
lib/transactions.ts                 helper agregasi transaksi
supabase/functions/recalc-weekly-scores/
supabase/migrations/
tests/
```

## Supabase

Jalankan migration:

```powershell
npx supabase db push
```

Deploy Edge Function:

```powershell
npx supabase functions deploy recalc-weekly-scores
```

Function mingguan bersifat idempoten per minggu: user yang sudah punya skor pada minggu berjalan akan dilewati.

## Scripts

```powershell
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
```
