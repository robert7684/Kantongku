"use client";

import { useState } from "react";
import { KPRSimulator } from "@/components/finance/KPRSimulator";
import { RetirementSimulator } from "@/components/finance/RetirementSimulator";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "kpr", label: "Simulasi KPR" },
  { id: "pensiun", label: "Roadmap Pensiun" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function SimulasiTabs({
  monthlyIncome,
  monthlyExpenses,
}: {
  monthlyIncome: number;
  monthlyExpenses: number;
}) {
  const [tab, setTab] = useState<TabId>("kpr");

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "kpr" && <KPRSimulator monthlyIncome={monthlyIncome} />}
      {tab === "pensiun" && (
        <RetirementSimulator
          monthlyIncome={monthlyIncome}
          monthlyExpenses={monthlyExpenses}
        />
      )}
    </div>
  );
}
