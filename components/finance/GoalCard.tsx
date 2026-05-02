import type { FinancialGoal } from "@/types/finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";

const TYPE_LABELS: Record<string, string> = {
  dana_darurat: "Dana Darurat",
  rumah: "Rumah",
  pensiun: "Pensiun",
  liburan: "Liburan",
  menikah: "Menikah",
  pendidikan: "Pendidikan",
  lainnya: "Lainnya",
};

export function GoalCard({ goal }: { goal: FinancialGoal }) {
  const progress = Math.min(
    100,
    goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{goal.title}</CardTitle>
          <Badge variant="muted">{TYPE_LABELS[goal.type] ?? goal.type}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-gray-500">Terkumpul</span>
          <span className="font-semibold text-gray-900">
            {formatRupiah(goal.current_amount)}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{progress.toFixed(0)}% tercapai</span>
          <span>Target: {formatRupiah(goal.target_amount)}</span>
        </div>
        {goal.target_date && (
          <p className="text-xs text-gray-500">
            Target tanggal:{" "}
            {new Date(goal.target_date).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
