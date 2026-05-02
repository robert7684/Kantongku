"use client";

import { Badge } from "@/components/ui/badge";

interface HealthScoreGaugeProps {
  score: number;
  category?: string;
  size?: number;
}

export function HealthScoreGauge({ score, category, size = 200 }: HealthScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = size * 0.4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped < 40
      ? "stroke-red-500"
      : clamped < 60
      ? "stroke-yellow-500"
      : clamped < 80
      ? "stroke-brand-500"
      : "stroke-emerald-500";

  const variant =
    clamped < 40
      ? "danger"
      : clamped < 60
      ? "warning"
      : clamped < 80
      ? "default"
      : "success";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-gray-200"
            strokeWidth={12}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`${color} transition-all duration-700`}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            fill="none"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-gray-900">{clamped}</span>
          <span className="text-xs text-gray-500">/ 100</span>
        </div>
      </div>
      {category && <Badge variant={variant as never}>{category}</Badge>}
    </div>
  );
}
