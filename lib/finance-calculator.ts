export interface KPRInput {
  propertyPrice: number;
  downPaymentPercent: number;
  loanTermYears: number;
  annualInterestRate: number;
  monthlyIncome: number;
}

export interface KPRResult {
  downPayment: number;
  loanAmount: number;
  monthlyInstallment: number;
  totalPayment: number;
  totalInterest: number;
  dtiRatio: number;
  affordabilityStatus: "mampu" | "batas" | "berat";
  yearsToSaveDP: number;
}

export function calculateKPR(input: KPRInput): KPRResult {
  const downPayment = input.propertyPrice * (input.downPaymentPercent / 100);
  const loanAmount = input.propertyPrice - downPayment;
  const monthlyRate = input.annualInterestRate / 100 / 12;
  const totalMonths = input.loanTermYears * 12;

  let monthlyInstallment = 0;
  if (loanAmount > 0 && totalMonths > 0) {
    if (monthlyRate === 0) {
      monthlyInstallment = loanAmount / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyInstallment = (loanAmount * monthlyRate * factor) / (factor - 1);
    }
  }

  const totalPayment = monthlyInstallment * totalMonths;
  const totalInterest = totalPayment - loanAmount;
  const dtiRatio =
    input.monthlyIncome > 0 ? (monthlyInstallment / input.monthlyIncome) * 100 : 0;

  let affordabilityStatus: KPRResult["affordabilityStatus"];
  if (dtiRatio <= 30) affordabilityStatus = "mampu";
  else if (dtiRatio <= 40) affordabilityStatus = "batas";
  else affordabilityStatus = "berat";

  const monthlySavingsForDP = input.monthlyIncome * 0.2;
  const yearsToSaveDP =
    monthlySavingsForDP > 0 ? downPayment / monthlySavingsForDP / 12 : Infinity;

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

export interface EmergencyFundResult {
  targetAmount: number;
  recommendedMonths: number;
}

export function calculateEmergencyFund(
  monthlyExpenses: number,
  dependents: number
): EmergencyFundResult {
  const months = dependents === 0 ? 3 : dependents <= 2 ? 6 : 9;
  return {
    targetAmount: monthlyExpenses * months,
    recommendedMonths: months,
  };
}

export interface RetirementInput {
  currentAge: number;
  retirementAge?: number;
  monthlyExpenses: number;
  inflation?: number;
  expectedReturn?: number;
  lifeExpectancy?: number;
}

export interface RetirementResult {
  yearsToRetire: number;
  yearsInRetirement: number;
  futureMonthlyExpenses: number;
  totalRetirementNeed: number;
  monthlyInvestmentNeeded: number;
}

export function calculateRetirement(input: RetirementInput): RetirementResult {
  const retirementAge = input.retirementAge ?? 55;
  const inflation = input.inflation ?? 0.06;
  const expectedReturn = input.expectedReturn ?? 0.08;
  const lifeExpectancy = input.lifeExpectancy ?? 75;

  const yearsToRetire = Math.max(0, retirementAge - input.currentAge);
  const yearsInRetirement = Math.max(0, lifeExpectancy - retirementAge);

  const futureMonthlyExpenses =
    input.monthlyExpenses * Math.pow(1 + inflation, yearsToRetire);
  const totalRetirementNeed = futureMonthlyExpenses * 12 * yearsInRetirement;

  // Future value of annuity formula -> solve for monthly contribution
  const monthlyRate = expectedReturn / 12;
  const months = yearsToRetire * 12;
  let monthlyInvestmentNeeded = 0;
  if (months > 0) {
    if (monthlyRate === 0) {
      monthlyInvestmentNeeded = totalRetirementNeed / months;
    } else {
      monthlyInvestmentNeeded =
        (totalRetirementNeed * monthlyRate) /
        (Math.pow(1 + monthlyRate, months) - 1);
    }
  }

  return {
    yearsToRetire,
    yearsInRetirement,
    futureMonthlyExpenses: Math.round(futureMonthlyExpenses),
    totalRetirementNeed: Math.round(totalRetirementNeed),
    monthlyInvestmentNeeded: Math.round(monthlyInvestmentNeeded),
  };
}

export interface SavingsGoalInput {
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  expectedReturn?: number;
}

export function calculateGoalTimeline(input: SavingsGoalInput): {
  monthsNeeded: number;
  yearsNeeded: number;
} {
  const remaining = Math.max(0, input.targetAmount - input.currentAmount);
  if (remaining === 0 || input.monthlyContribution <= 0) {
    return { monthsNeeded: 0, yearsNeeded: 0 };
  }
  const r = (input.expectedReturn ?? 0) / 12;
  if (r === 0) {
    const m = remaining / input.monthlyContribution;
    return { monthsNeeded: Math.ceil(m), yearsNeeded: m / 12 };
  }
  // n = ln(1 + r * remaining / payment) / ln(1 + r)
  const months = Math.log(1 + (r * remaining) / input.monthlyContribution) / Math.log(1 + r);
  return { monthsNeeded: Math.ceil(months), yearsNeeded: months / 12 };
}

/**
 * Hitung skor kesehatan keuangan deterministik (fallback jika AI gagal /
 * untuk preview cepat sebelum panggil AI).
 */
export function calculateHealthScore(profile: {
  monthlyIncome: number;
  monthlyExpenses: Record<string, number>;
  totalDebt: number;
  totalAssets: number;
  dependents: number;
}): {
  score: number;
  category: "Kritis" | "Perlu Perbaikan" | "Sehat" | "Excellent";
  breakdown: {
    cashflow: number;
    emergency_fund: number;
    debt_ratio: number;
    savings_rate: number;
  };
} {
  const totalExpenses = Object.values(profile.monthlyExpenses).reduce(
    (a, b) => a + b,
    0
  );
  const surplus = profile.monthlyIncome - totalExpenses;
  const savingsRate =
    profile.monthlyIncome > 0 ? surplus / profile.monthlyIncome : -1;

  // Cashflow score (0-100): rasio surplus
  const cashflow = Math.max(0, Math.min(100, savingsRate * 250 + 30));

  // Emergency fund score: aset cair / target
  const emergency = calculateEmergencyFund(totalExpenses, profile.dependents);
  const efRatio = emergency.targetAmount > 0 ? profile.totalAssets / emergency.targetAmount : 0;
  const emergency_fund = Math.max(0, Math.min(100, efRatio * 100));

  // Debt ratio: makin rendah makin baik (target <30% income)
  const monthlyDebtPayment = profile.totalDebt * 0.025; // estimasi cicilan ~2.5% saldo
  const dti =
    profile.monthlyIncome > 0 ? monthlyDebtPayment / profile.monthlyIncome : 0;
  const debt_ratio = Math.max(0, Math.min(100, (1 - dti / 0.5) * 100));

  // Savings rate
  const savings_rate = Math.max(0, Math.min(100, savingsRate * 400));

  const score = Math.round(
    cashflow * 0.3 + emergency_fund * 0.25 + debt_ratio * 0.25 + savings_rate * 0.2
  );

  let category: "Kritis" | "Perlu Perbaikan" | "Sehat" | "Excellent";
  if (score < 40) category = "Kritis";
  else if (score < 60) category = "Perlu Perbaikan";
  else if (score < 80) category = "Sehat";
  else category = "Excellent";

  return {
    score,
    category,
    breakdown: {
      cashflow: Math.round(cashflow),
      emergency_fund: Math.round(emergency_fund),
      debt_ratio: Math.round(debt_ratio),
      savings_rate: Math.round(savings_rate),
    },
  };
}
