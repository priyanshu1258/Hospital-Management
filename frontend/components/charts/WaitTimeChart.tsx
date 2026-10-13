"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface WaitTimeChartItem {
  label: string;
  value: number;
  color?: string;
}

export interface WaitTimeChartProps {
  data: WaitTimeChartItem[];
  title?: string;
  maxValue?: number;
  className?: string;
}

export function WaitTimeChart({
  data,
  title = "Wait Time Distribution (minutes)",
  maxValue,
  className,
}: WaitTimeChartProps) {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      {title && <h3 className="text-base font-semibold text-slate-900 mb-4">{title}</h3>}
      <div className="space-y-3">
        {data.map((item, i) => {
          const percent = Math.min(100, Math.round((item.value / max) * 100));
          return (
            <div key={i} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-600">
                <span className="font-medium">{item.label}</span>
                <span className="tabular-nums font-semibold text-slate-900">{item.value} min</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", item.color || "bg-blue-600")}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WaitTimeChart;
