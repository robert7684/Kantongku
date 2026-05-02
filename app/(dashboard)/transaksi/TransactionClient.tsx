"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { Select } from "@/components/ui/select";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/utils";
import { summarizeTransactions, type TransactionMonthlySummary } from "@/lib/transactions";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
  type TransactionType,
} from "@/types/finance";

interface TransactionClientProps {
  initialTransactions: Transaction[];
  initialSummary: TransactionMonthlySummary;
}

const today = () => new Date().toISOString().slice(0, 10);

export function TransactionClient({
  initialTransactions,
  initialSummary,
}: TransactionClientProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(
    () => summarizeTransactions(transactions),
    [transactions]
  );
  const displayedSummary = transactions === initialTransactions ? initialSummary : summary;
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function changeType(nextType: TransactionType) {
    setType(nextType);
    setCategory(nextType === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  }

  async function syncProfile(supabase: ReturnType<typeof createSupabaseBrowser>) {
    const { error: syncError } = await supabase.rpc(
      "sync_financial_profile_from_transactions"
    );
    if (syncError) throw syncError;
  }

  async function addTransaction(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      if (amount <= 0) throw new Error("Nominal transaksi wajib diisi.");

      const supabase = createSupabaseBrowser();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesi habis, silakan masuk lagi.");

      const { data, error: insertError } = await supabase
        .from("transactions")
        .insert({
          user_id: user.id,
          amount,
          type,
          category,
          description: description.trim() || null,
          date,
        })
        .select("id,user_id,amount,type,category,description,date,created_at")
        .single();

      if (insertError) throw insertError;
      await syncProfile(supabase);

      setTransactions((current) => [data as Transaction, ...current]);
      setAmount(0);
      setDescription("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan transaksi.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteTransaction(id: string) {
    setBusy(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowser();
      const { error: deleteError } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id);
      if (deleteError) throw deleteError;

      await syncProfile(supabase);
      setTransactions((current) => current.filter((item) => item.id !== id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus transaksi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Input Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addTransaction} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={type === "expense" ? "default" : "outline"}
                  onClick={() => changeType("expense")}
                >
                  Pengeluaran
                </Button>
                <Button
                  type="button"
                  variant={type === "income" ? "default" : "outline"}
                  onClick={() => changeType("income")}
                >
                  Pemasukan
                </Button>
              </div>

              <div>
                <Label>Nominal</Label>
                <RupiahInput value={amount} onChange={setAmount} />
              </div>

              <div>
                <Label htmlFor="category">Kategori</Label>
                <Select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="date">Tanggal</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="description">Catatan</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Opsional"
                />
              </div>

              {error && (
                <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Simpan
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <SummaryCard label="Pemasukan" value={formatRupiah(displayedSummary.income)} />
          <SummaryCard
            label="Pengeluaran"
            value={formatRupiah(displayedSummary.totalExpenses)}
          />
          <SummaryCard label="Net bulan ini" value={formatRupiah(displayedSummary.net)} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Bulan Ini</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
              Belum ada transaksi bulan ini.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="grid grid-cols-[1fr_auto] gap-4 py-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-gray-900">
                        {transaction.category}
                      </p>
                      <span
                        className={
                          transaction.type === "income"
                            ? "rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700"
                            : "rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-700"
                        }
                      >
                        {transaction.type === "income" ? "Masuk" : "Keluar"}
                      </span>
                    </div>
                    {transaction.description && (
                      <p className="mt-1 text-sm text-gray-600">
                        {transaction.description}
                      </p>
                    )}
                    <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {transaction.date}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <p className="whitespace-nowrap text-sm font-semibold">
                      {transaction.type === "income" ? "+" : "-"}
                      {formatRupiah(transaction.amount)}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteTransaction(transaction.id)}
                      disabled={busy}
                      aria-label="Hapus transaksi"
                    >
                      <Trash2 className="h-4 w-4 text-gray-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
        <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
      </CardContent>
    </Card>
  );
}
