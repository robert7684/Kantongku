# 🔧 Implementation Guide — AI Finance Planner

Panduan teknis lengkap untuk membangun AI Finance Planner dari nol hingga production-ready.

---

## 1. Database Schema (Supabase)

```sql
-- Users profile keuangan
CREATE TABLE financial_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_income INTEGER NOT NULL DEFAULT 0,        -- dalam Rupiah
  monthly_expenses JSONB DEFAULT '{}',              -- breakdown per kategori
  total_debt INTEGER DEFAULT 0,
  total_assets INTEGER DEFAULT 0,
  dependents INTEGER DEFAULT 0,
  employment_type TEXT CHECK (employment_type IN ('pns', 'swasta', 'wiraswasta', 'freelance')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transaksi / cashflow
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL,                           -- makan, transport, tagihan, dll
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Target keuangan
CREATE TABLE financial_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT CHECK (type IN ('dana_darurat', 'rumah', 'pensiun', 'liburan', 'menikah', 'pendidikan', 'lainnya')),
  target_amount INTEGER NOT NULL,
  current_amount INTEGER DEFAULT 0,
  monthly_contribution INTEGER,
  target_date DATE,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Riwayat skor keuangan
CREATE TABLE health_scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  breakdown JSONB,                                  -- skor per komponen
  ai_summary TEXT,
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Riwayat chat dengan AI
CREATE TABLE chat_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ad impressions tracking
CREATE TABLE ad_impressions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  ad_slot TEXT,
  page_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE financial_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own data" ON financial_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own data" ON transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own data" ON financial_goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own data" ON health_scores FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own data" ON chat_sessions FOR ALL USING (auth.uid() = user_id);
```

---

## 2. Claude API Integration

### 2.1 Financial Health Analyzer (`lib/claude.ts`)

```typescript
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface FinancialProfile {
  monthlyIncome: number;
  monthlyExpenses: Record<string, number>;
  totalDebt: number;
  totalAssets: number;
  dependents: number;
  employmentType: string;
}

export async function analyzeFinancialHealth(profile: FinancialProfile) {
  const totalExpenses = Object.values(profile.monthlyExpenses).reduce((a, b) => a + b, 0);

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1500,
    system: `Kamu adalah AI Financial Coach untuk pasar Indonesia. 
Tugasmu menganalisis kesehatan keuangan pengguna dan memberikan saran yang actionable dalam Bahasa Indonesia yang mudah dipahami.

ATURAN WAJIB:
- Selalu sertakan disclaimer: "Ini adalah edukasi keuangan, bukan saran investasi resmi."
- Gunakan angka dalam Rupiah (format: Rp X.XXX.XXX)
- Fokus pada kondisi ekonomi Indonesia (gaji UMR, harga properti lokal, dll)
- Jangan pernah merekomendasikan produk keuangan tertentu secara langsung
- Nada: supportif, tidak menghakimi, seperti teman yang paham keuangan

OUTPUT FORMAT: JSON dengan struktur:
{
  "score": number (0-100),
  "category": "Kritis|Perlu Perbaikan|Sehat|Excellent",
  "breakdown": {
    "cashflow": number,
    "emergency_fund": number,
    "debt_ratio": number,
    "savings_rate": number
  },
  "summary": "string (2-3 kalimat ringkasan)",
  "top_issues": ["string"],
  "quick_wins": ["string"],
  "disclaimer": "string"
}`,
    messages: [
      {
        role: "user",
        content: `Analisis kesehatan keuangan berikut:
- Penghasilan bulanan: Rp ${profile.monthlyIncome.toLocaleString("id-ID")}
- Total pengeluaran bulanan: Rp ${totalExpenses.toLocaleString("id-ID")}
- Breakdown pengeluaran: ${JSON.stringify(profile.monthlyExpenses)}
- Total utang aktif: Rp ${profile.totalDebt.toLocaleString("id-ID")}
- Total aset: Rp ${profile.totalAssets.toLocaleString("id-ID")}
- Tanggungan: ${profile.dependents} orang
- Status pekerjaan: ${profile.employmentType}`,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  return JSON.parse(content.text) as {
    score: number;
    category: string;
    breakdown: Record<string, number>;
    summary: string;
    top_issues: string[];
    quick_wins: string[];
    disclaimer: string;
  };
}

export async function chatWithCoach(
  messages: { role: "user" | "assistant"; content: string }[],
  userProfile: FinancialProfile
) {
  const totalExpenses = Object.values(userProfile.monthlyExpenses).reduce((a, b) => a + b, 0);
  const savingsRate = ((userProfile.monthlyIncome - totalExpenses) / userProfile.monthlyIncome) * 100;

  const stream = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 800,
    stream: true,
    system: `Kamu adalah AI Financial Coach Indonesia yang ramah dan supportif.
Profil pengguna saat ini:
- Penghasilan: Rp ${userProfile.monthlyIncome.toLocaleString("id-ID")}/bulan
- Pengeluaran: Rp ${totalExpenses.toLocaleString("id-ID")}/bulan  
- Tingkat tabungan: ${savingsRate.toFixed(1)}%
- Total utang: Rp ${userProfile.totalDebt.toLocaleString("id-ID")}

Berikan jawaban yang personal, singkat (maks 3 paragraf), dan actionable.
Selalu gunakan Bahasa Indonesia yang santai tapi informatif.
Jika pertanyaan di luar keuangan, arahkan kembali ke topik perencanaan keuangan.
WAJIB: Akhiri setiap jawaban soal investasi dengan disclaimer singkat.`,
    messages,
  });

  return stream;
}
```

### 2.2 KPR Simulator (`lib/finance-calculator.ts`)

```typescript
export interface KPRInput {
  propertyPrice: number;       // Harga properti
  downPaymentPercent: number;  // DP dalam persen (10-30%)
  loanTermYears: number;       // Tenor (5-30 tahun)
  annualInterestRate: number;  // Bunga per tahun (%)
  monthlyIncome: number;
}

export interface KPRResult {
  downPayment: number;
  loanAmount: number;
  monthlyInstallment: number;
  totalPayment: number;
  totalInterest: number;
  dtiRatio: number;           // Debt-to-Income ratio
  affordabilityStatus: 'mampu' | 'batas' | 'berat';
  yearsToSaveDP: number;      // Berapa tahun untuk kumpulkan DP (asumsi 20% income)
}

export function calculateKPR(input: KPRInput): KPRResult {
  const downPayment = input.propertyPrice * (input.downPaymentPercent / 100);
  const loanAmount = input.propertyPrice - downPayment;
  const monthlyRate = input.annualInterestRate / 100 / 12;
  const totalMonths = input.loanTermYears * 12;

  const monthlyInstallment =
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1);

  const totalPayment = monthlyInstallment * totalMonths;
  const totalInterest = totalPayment - loanAmount;
  const dtiRatio = (monthlyInstallment / input.monthlyIncome) * 100;

  let affordabilityStatus: 'mampu' | 'batas' | 'berat';
  if (dtiRatio <= 30) affordabilityStatus = 'mampu';
  else if (dtiRatio <= 40) affordabilityStatus = 'batas';
  else affordabilityStatus = 'berat';

  // Asumsi bisa menabung 20% income untuk DP
  const monthlySavingsForDP = input.monthlyIncome * 0.20;
  const yearsToSaveDP = downPayment / monthlySavingsForDP / 12;

  return {
    downPayment,
    loanAmount,
    monthlyInstallment,
    totalPayment,
    totalInterest,
    dtiRatio,
    affordabilityStatus,
    yearsToSaveDP,
  };
}

export function calculateEmergencyFund(monthlyExpenses: number, dependents: number) {
  const months = dependents === 0 ? 3 : dependents <= 2 ? 6 : 9;
  return {
    targetAmount: monthlyExpenses * months,
    recommendedMonths: months,
  };
}

export function calculateRetirement(
  currentAge: number,
  retirementAge: number = 55,
  monthlyExpenses: number,
  inflation: number = 0.06  // 6% inflasi Indonesia
) {
  const yearsToRetire = retirementAge - currentAge;
  const lifeExpectancy = 75;
  const yearsInRetirement = lifeExpectancy - retirementAge;

  // Kebutuhan bulanan saat pensiun (adjusted for inflation)
  const futureMonthlyExpenses = monthlyExpenses * Math.pow(1 + inflation, yearsToRetire);
  const totalRetirementNeed = futureMonthlyExpenses * 12 * yearsInRetirement;

  // Asumsi return investasi 8% per tahun
  const monthlyInvestmentNeeded =
    (totalRetirementNeed * 0.08 / 12) /
    (Math.pow(1 + 0.08 / 12, yearsToRetire * 12) - 1);

  return {
    yearsToRetire,
    futureMonthlyExpenses: Math.round(futureMonthlyExpenses),
    totalRetirementNeed: Math.round(totalRetirementNeed),
    monthlyInvestmentNeeded: Math.round(monthlyInvestmentNeeded),
  };
}
```

---

## 3. Ad Components

### 3.1 Google AdSense Setup (`components/ads/BannerAd.tsx`)

```typescript
"use client";
import { useEffect } from "react";

interface BannerAdProps {
  slot: string;
  format?: "auto" | "rectangle" | "leaderboard";
  className?: string;
}

export function BannerAd({ slot, format = "auto", className = "" }: BannerAdProps) {
  useEffect(() => {
    try {
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    } catch (e) {
      console.error("AdSense error:", e);
    }
  }, []);

  return (
    <div className={`ad-container ${className}`} aria-label="Iklan">
      <p className="text-xs text-gray-400 text-center mb-1">Iklan</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}

// Sidebar ad — tampil di kanan konten utama
export function SidebarAd() {
  return (
    <BannerAd
      slot="1234567890"
      format="rectangle"
      className="sticky top-4 hidden lg:block"
    />
  );
}

// In-content ad — tampil antara section, max 1x per halaman
export function InContentAd() {
  return (
    <BannerAd
      slot="0987654321"
      format="auto"
      className="my-6 border-t border-b border-gray-100 py-4"
    />
  );
}
```

### 3.2 AdSense Script (`app/layout.tsx`)

```typescript
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_ID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

## 4. API Routes

### 4.1 Financial Analysis (`app/api/ai/analyze/route.ts`)

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeFinancialHealth } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await request.json();

  try {
    const analysis = await analyzeFinancialHealth(profile);

    // Simpan skor ke database
    await supabase.from("health_scores").insert({
      user_id: user.id,
      score: analysis.score,
      breakdown: analysis.breakdown,
      ai_summary: analysis.summary,
    });

    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal menganalisis keuangan" },
      { status: 500 }
    );
  }
}
```

### 4.2 AI Chat Stream (`app/api/ai/chat/route.ts`)

```typescript
import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { chatWithCoach } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages, profile } = await request.json();

  const stream = await chatWithCoach(messages, profile);

  // Return as Server-Sent Events
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
          );
        }
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

---

## 5. Halaman Utama — Dashboard Layout

```
Layout Dashboard:
┌─────────────────────────────────────────────────────┐
│ Navbar: Logo | Fitur | Tentang | Daftar/Masuk       │
├───────────────────────────────┬─────────────────────┤
│                               │                     │
│  Skor Kesehatan Keuangan      │  [SIDEBAR AD]       │
│  ┌─────────────────────────┐  │  Google Adsense     │
│  │   Gauge: 72/100 Sehat   │  │  300x250            │
│  └─────────────────────────┘  │                     │
│                               │  ─────────────────  │
│  Ringkasan Cepat              │                     │
│  • Sisa bulan: Rp 2.1jt       │  [Referral Card]    │
│  • Dana darurat: 4/6 bulan    │  "Mulai investasi   │
│  • Cicilan: 28% income ✓      │   reksa dana dari   │
│                               │   Rp 10.000"        │
│  [IN-CONTENT AD]              │  [Buka Akun Bibit]  │
│                               │                     │
│  Quick Actions:               └─────────────────────┘
│  [Catat Transaksi] [Simulasi KPR] [Tanya AI Coach]  │
└─────────────────────────────────────────────────────┘
```

---

## 6. SEO & Content Strategy untuk Traffic Organik

Halaman statis yang dioptimasi untuk keyword tinggi:

```
/kalkulator/kpr              → "kalkulator KPR 2025"
/kalkulator/dana-darurat     → "berapa dana darurat yang ideal"
/kalkulator/pensiun          → "simulasi pensiun dini"
/panduan/cashflow            → "cara mengatur keuangan gaji UMR"
/panduan/investasi-pemula    → "cara mulai investasi pemula Indonesia"
```

Setiap halaman kalkulator = high AdSense CTR karena high intent.

---

## 7. Deployment Checklist

```bash
# Vercel
vercel env add ANTHROPIC_API_KEY
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXT_PUBLIC_ADSENSE_ID
vercel env add NEXT_PUBLIC_GA_MEASUREMENT_ID

# AdSense
# 1. Daftarkan domain di Google AdSense
# 2. Tambahkan ads.txt di /public/ads.txt:
#    google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0

# Supabase Production
# 1. Enable email auth
# 2. Set site URL ke domain production
# 3. Jalankan migrations
```

---

## 8. Performa & Optimasi

- Gunakan `React.Suspense` untuk loading state AI responses
- Cache hasil analisis keuangan di Supabase (recalculate hanya jika profil berubah)
- AdSense: lazy load ads yang below the fold
- Gunakan `next/image` untuk semua gambar
- Target Lighthouse score: >90 (penting untuk AdSense approval)
