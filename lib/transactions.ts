import type { Transaction } from "@/types/finance";

export interface TransactionMonthlySummary {
  income: number;
  expenses: Record<string, number>;
  totalExpenses: number;
  net: number;
}

export interface DailyExpensePoint {
  date: string;
  amount: number;
}

export interface ExpenseForecast {
  actualExpenses: number;
  forecastExpenses: number;
  averageDailyExpense: number;
  remainingDays: number;
  daysInMonth: number;
  elapsedDays: number;
  projectedNet: number;
  dailyExpenses: DailyExpensePoint[];
}

export function getMonthRange(date = new Date()) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));

  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function toUtcDate(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function buildExpenseForecast(
  transactions: Pick<Transaction, "amount" | "type" | "date">[],
  monthlyIncome: number,
  date = new Date()
): ExpenseForecast {
  const current = toUtcDate(date);
  const monthStart = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), 1));
  const nextMonthStart = new Date(
    Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 1)
  );
  const daysInMonth = Math.round(
    (nextMonthStart.getTime() - monthStart.getTime()) / 86_400_000
  );
  const elapsedDays = Math.min(daysInMonth, current.getUTCDate());
  const remainingDays = Math.max(0, daysInMonth - elapsedDays);
  const byDate = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.type !== "expense") continue;
    byDate.set(
      transaction.date,
      (byDate.get(transaction.date) ?? 0) + transaction.amount
    );
  }

  const dailyExpenses: DailyExpensePoint[] = [];
  for (let index = 0; index < elapsedDays; index += 1) {
    const day = new Date(monthStart);
    day.setUTCDate(day.getUTCDate() + index);
    const key = dateKey(day);
    dailyExpenses.push({ date: key, amount: byDate.get(key) ?? 0 });
  }

  const actualExpenses = dailyExpenses.reduce((sum, point) => sum + point.amount, 0);
  const averageDailyExpense =
    elapsedDays > 0 ? Math.round(actualExpenses / elapsedDays) : 0;
  const forecastExpenses = Math.round(averageDailyExpense * daysInMonth);

  return {
    actualExpenses,
    forecastExpenses,
    averageDailyExpense,
    remainingDays,
    daysInMonth,
    elapsedDays,
    projectedNet: monthlyIncome - forecastExpenses,
    dailyExpenses,
  };
}

export function summarizeTransactions(
  transactions: Pick<Transaction, "amount" | "type" | "category">[]
): TransactionMonthlySummary {
  const summary: TransactionMonthlySummary = {
    income: 0,
    expenses: {},
    totalExpenses: 0,
    net: 0,
  };

  for (const transaction of transactions) {
    if (transaction.type === "income") {
      summary.income += transaction.amount;
      continue;
    }

    summary.expenses[transaction.category] =
      (summary.expenses[transaction.category] ?? 0) + transaction.amount;
    summary.totalExpenses += transaction.amount;
  }

  summary.net = summary.income - summary.totalExpenses;
  return summary;
}
