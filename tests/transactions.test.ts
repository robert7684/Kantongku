import { describe, expect, it } from "vitest";
import {
  buildExpenseForecast,
  getMonthRange,
  summarizeTransactions,
} from "@/lib/transactions";

describe("transactions helpers", () => {
  it("summarizes income, expense categories, and net cashflow", () => {
    const summary = summarizeTransactions([
      { type: "income", amount: 10_000_000, category: "Gaji" },
      { type: "expense", amount: 2_000_000, category: "Makan" },
      { type: "expense", amount: 500_000, category: "Makan" },
      { type: "expense", amount: 1_000_000, category: "Transportasi" },
    ]);

    expect(summary).toEqual({
      income: 10_000_000,
      expenses: {
        Makan: 2_500_000,
        Transportasi: 1_000_000,
      },
      totalExpenses: 3_500_000,
      net: 6_500_000,
    });
  });

  it("builds an inclusive-exclusive UTC month range", () => {
    expect(getMonthRange(new Date("2026-05-21T12:00:00.000Z"))).toEqual({
      start: "2026-05-01",
      end: "2026-06-01",
    });
  });

  it("forecasts monthly expenses from elapsed daily spending", () => {
    const forecast = buildExpenseForecast(
      [
        { type: "expense", amount: 100_000, date: "2026-05-01" },
        { type: "expense", amount: 200_000, date: "2026-05-02" },
        { type: "income", amount: 5_000_000, date: "2026-05-02" },
      ],
      5_000_000,
      new Date("2026-05-03T12:00:00.000Z")
    );

    expect(forecast.actualExpenses).toBe(300_000);
    expect(forecast.averageDailyExpense).toBe(100_000);
    expect(forecast.forecastExpenses).toBe(3_100_000);
    expect(forecast.projectedNet).toBe(1_900_000);
    expect(forecast.dailyExpenses).toHaveLength(3);
  });
});
