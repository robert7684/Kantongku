export type EmploymentType = "pns" | "swasta" | "wiraswasta" | "freelance";

export type GoalType =
  | "dana_darurat"
  | "rumah"
  | "pensiun"
  | "liburan"
  | "menikah"
  | "pendidikan"
  | "lainnya";

export type TransactionType = "income" | "expense";

export type HealthCategory =
  | "Kritis"
  | "Perlu Perbaikan"
  | "Sehat"
  | "Excellent";

export interface FinancialProfile {
  monthlyIncome: number;
  monthlyExpenses: Record<string, number>;
  totalDebt: number;
  totalAssets: number;
  dependents: number;
  age?: number;
  employmentType: EmploymentType;
}

export interface HealthAnalysis {
  score: number;
  category: HealthCategory;
  breakdown: {
    cashflow: number;
    emergency_fund: number;
    debt_ratio: number;
    savings_rate: number;
  };
  summary: string;
  top_issues: string[];
  quick_wins: string[];
  disclaimer: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string | null;
  date: string;
  created_at: string;
}

export interface FinancialGoal {
  id: string;
  user_id: string;
  title: string;
  type: GoalType;
  target_amount: number;
  current_amount: number;
  monthly_contribution: number | null;
  target_date: string | null;
  status: string;
  created_at: string;
}

export const EXPENSE_CATEGORIES = [
  "Makan & Belanja Harian",
  "Transportasi",
  "Tagihan & Listrik",
  "Cicilan",
  "Hiburan",
  "Pendidikan",
  "Kesehatan",
  "Lainnya",
] as const;

export const INCOME_CATEGORIES = [
  "Gaji",
  "Bonus / THR",
  "Freelance / Side Hustle",
  "Investasi",
  "Lainnya",
] as const;
