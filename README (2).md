# 💰 AI Finance Planner Indonesia

> Perencana keuangan pribadi berbasis AI — gratis untuk semua, monetisasi via iklan & referral produk keuangan.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Stack](https://img.shields.io/badge/stack-Next.js%20%7C%20Claude%20API%20%7C%20Supabase-blue)
![Market](https://img.shields.io/badge/market-Indonesia-red)

---

## 🎯 Tentang Produk

**AI Finance Planner** adalah web app perencanaan keuangan pribadi berbasis AI yang dirancang khusus untuk pasar Indonesia. Produk ini **100% gratis** untuk pengguna, dengan model monetisasi melalui:

- **Google AdSense** — banner & display ads yang tidak mengganggu
- **Komisi referral** — reksa dana (Bibit, Ajaib), asuransi, tabungan digital
- **Native content ads** — konten edukasi keuangan bersponsor dari mitra OJK

Target pengguna: PNS, guru, karyawan swasta, fresh graduate, pasangan muda yang ingin merencanakan keuangan tapi tidak mampu bayar konsultan keuangan.

---

## ✨ Fitur Utama

### Phase 1 — Financial Health Check (MVP)
- **Input profil keuangan**: gaji, pengeluaran rutin, utang aktif, aset yang dimiliki
- **Skor Kesehatan Keuangan (0–100)**: visual gauge dengan kategori Kritis / Perlu Perbaikan / Sehat / Excellent
- **Analisis cashflow**: identifikasi "kebocoran keuangan" otomatis per kategori
- **Target dana darurat**: kalkulasi otomatis berdasarkan pengeluaran bulanan (3x / 6x)
- **AI Chat Coach**: tanya jawab bebas seputar kondisi keuangan personal

### Phase 2 — Goal Planning & Simulasi
- **Simulasi KPR**: input harga rumah → output cicilan, DP yang dibutuhkan, timeline menabung
- **Roadmap pensiun**: estimasi kebutuhan dana pensiun berdasarkan usia & pendapatan saat ini
- **Tabungan goals**: liburan, menikah, kuliah anak — dengan timeline realistis
- **Rekomendasi produk keuangan** (framing edukasi, bukan advisory)

### Phase 3 — Monetisasi & Komunitas
- **Referral reksa dana & asuransi** dengan komisi transparan
- **Kalkulator cicilan**: KKB, KTA, pinjaman koperasi
- **Integrasi data rekening** (read-only via open banking)
- **AI Coach Arisan/Koperasi**: fitur kelompok

---

## 💸 Model Monetisasi (Gratis untuk User)

| Sumber | Mekanisme | Estimasi Revenue |
|--------|-----------|-----------------|
| Google AdSense | Display ads di sidebar & antara section | Rp 500–2.000/1.000 pageview |
| Referral Bibit/Ajaib | CPA per user yang buka rekening | Rp 15.000–50.000/konversi |
| Referral Asuransi | Lead generation ke mitra | Rp 25.000–100.000/lead |
| Native Content Ads | Konten edukasi bersponsor | Negotiated per campaign |

> ⚠️ **Prinsip iklan**: Tidak ada pop-up mengganggu. Iklan hanya di area yang tidak menghambat pengalaman perencanaan keuangan. Label "Iklan" selalu jelas terlihat.

---

## 🛠️ Tech Stack

```
Frontend     : Next.js 14 (App Router) + TypeScript
Styling      : Tailwind CSS + shadcn/ui
AI Engine    : Claude API (claude-sonnet-4-20250514)
Database     : Supabase (PostgreSQL + Auth + RLS)
Hosting      : Vercel (auto-deploy dari GitHub)
Analytics    : Vercel Analytics + Google Analytics 4
Ads          : Google AdSense
Email        : Resend
```

---

## 📁 Struktur Proyek

```
ai-finance-planner/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── dashboard/          # Ringkasan keuangan & skor
│   │   ├── cashflow/           # Analisis pemasukan & pengeluaran
│   │   ├── goals/              # Target keuangan
│   │   ├── simulasi/           # KPR, pensiun, tabungan
│   │   └── chat/               # AI Coach chat
│   ├── api/
│   │   ├── ai/chat/            # Claude API endpoint
│   │   ├── ai/analyze/         # Financial health analysis
│   │   └── ads/track/          # Ad impression tracking
│   ├── layout.tsx
│   └── page.tsx                # Landing page
├── components/
│   ├── ads/                    # AdSense components
│   │   ├── BannerAd.tsx
│   │   ├── SidebarAd.tsx
│   │   └── InContentAd.tsx
│   ├── finance/                # Finance-specific components
│   │   ├── HealthScoreGauge.tsx
│   │   ├── CashflowChart.tsx
│   │   ├── GoalCard.tsx
│   │   └── SimulationForm.tsx
│   ├── chat/
│   │   └── AIChatCoach.tsx
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── claude.ts               # Claude API wrapper
│   ├── finance-calculator.ts   # Kalkulasi keuangan
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── prompts/                # System prompts untuk Claude
│       ├── financial-analyzer.ts
│       ├── chat-coach.ts
│       └── simulation.ts
├── types/
│   └── finance.ts
├── claude.md                   # Instruksi untuk Claude Code
├── implementation.md           # Detail implementasi
└── README.md
```

---

## 🚀 Quick Start

```bash
# 1. Clone repo
git clone https://github.com/yourusername/ai-finance-planner.git
cd ai-finance-planner

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp .env.example .env.local
# Isi: ANTHROPIC_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
# Isi: NEXT_PUBLIC_ADSENSE_ID, NEXT_PUBLIC_GA_ID

# 4. Setup database
npx supabase db push

# 5. Jalankan development server
npm run dev
```

---

## 🔐 Environment Variables

```env
# Claude AI
ANTHROPIC_API_KEY=sk-ant-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Google
NEXT_PUBLIC_ADSENSE_ID=ca-pub-xxxxxxxxxxxxxxxx
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# App
NEXT_PUBLIC_APP_URL=https://aifinanceplanner.id
```

---

## ⚖️ Compliance & Disclaimer

- Semua output AI **wajib** menyertakan disclaimer: *"Ini adalah edukasi keuangan, bukan saran investasi. Konsultasikan dengan perencana keuangan bersertifikat (CFP) untuk keputusan finansial penting."*
- Produk diposisikan sebagai **alat edukasi keuangan**, bukan platform advisory yang memerlukan lisensi OJK
- Data keuangan pengguna dienkripsi dan tidak pernah dijual ke pihak ketiga
- Referral produk keuangan menggunakan label jelas: "Ini adalah rekomendasi berbayar"

---

## 📊 Target Metrics (6 Bulan)

| Metric | Target |
|--------|--------|
| MAU | 10.000 pengguna aktif |
| Sesi/user/bulan | 4–6 sesi |
| Pageviews/bulan | 150.000+ |
| AdSense revenue | Rp 3–8 juta/bulan |
| Referral konversi | 200–500 per bulan |

---

## 📄 Lisensi

MIT License — bebas digunakan dan dimodifikasi dengan atribusi.
