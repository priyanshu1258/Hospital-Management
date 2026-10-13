import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export interface KpiCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function KpiCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  trend,
  className,
}: KpiCardProps) {
  const effectiveTrend =
    trend ??
    (change !== undefined
      ? change > 0
        ? "up"
        : change < 0
        ? "down"
        : "neutral"
      : undefined);

  return (
    <Card className={cn("overflow-hidden bg-white border-slate-200 shadow-sm", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            {icon}
          </div>
        </div>

        <div className="mt-3">
          <div className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </div>
        </div>

        {(effectiveTrend !== undefined || change !== undefined || changeLabel) && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            {effectiveTrend === "up" && (
              <span className="inline-flex items-center font-medium text-green-600">
                <ArrowUpRight className="mr-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {change !== undefined ? `${change > 0 ? "+" : ""}${change}%` : null}
              </span>
            )}
            {effectiveTrend === "down" && (
              <span className="inline-flex items-center font-medium text-red-600">
                <ArrowDownRight className="mr-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {change !== undefined ? `${change}%` : null}
              </span>
            )}
            {effectiveTrend === "neutral" && (
              <span className="inline-flex items-center font-medium text-slate-500">
                <Minus className="mr-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {change !== undefined ? `${change}%` : null}
              </span>
            )}
            {changeLabel && (
              <span className="text-slate-500 truncate">{changeLabel}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default KpiCard;
