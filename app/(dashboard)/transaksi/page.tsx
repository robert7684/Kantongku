import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getMonthRange, summarizeTransactions } from "@/lib/transactions";
import type { Transaction } from "@/types/finance";
import { TransactionClient } from "./TransactionClient";

export const dynamic = "force-dynamic";

export default async function TransaksiPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const month = getMonthRange();
  const { data } = await supabase
    .from("transactions")
    .select("id,user_id,amount,type,category,description,date,created_at")
    .eq("user_id", user.id)
    .gte("date", month.start)
    .lt("date", month.end)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  const transactions = (data ?? []) as Transaction[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Transaksi Harian</h1>
        <p className="text-gray-600">
          Catat pemasukan dan pengeluaran harian. Ringkasan bulan ini otomatis
          tersinkron ke profil keuangan.
        </p>
      </div>
      <TransactionClient
        initialTransactions={transactions}
        initialSummary={summarizeTransactions(transactions)}
      />
    </div>
  );
}
