"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface ComparisonMetric {
  metric: string;
  fifo: number;
  optimized: number;
  unit?: string;
  improvementPct: number;
  lowerIsBetter?: boolean;
}

export interface ComparisonChartProps {
  metrics: ComparisonMetric[];
  title?: string;
  className?: string;
}

export function ComparisonChart({
  metrics,
  title = "Queue Performance: Traditional FIFO vs MediQueue Optimized",
  className,
}: ComparisonChartProps) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">Simulated 8-hour shift under Poisson arrivals</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-slate-400 inline-block" />
            <span className="text-slate-600">Standard FIFO</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-blue-600 inline-block" />
            <span className="text-blue-700 font-semibold">MediQueue Optimized</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {metrics.map((item, idx) => {
          const maxVal = Math.max(item.fifo, item.optimized, 1);
          const fifoPct = (item.fifo / maxVal) * 100;
          const optPct = (item.optimized / maxVal) * 100;

          return (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">{item.metric}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-bold",
                    item.improvementPct > 0
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  )}
                >
                  {item.improvementPct > 0 ? `-${item.improvementPct}% reduction` : `${item.improvementPct}%`}
                </Badge>
              </div>

              <div className="space-y-1">
                {/* FIFO Row */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-mono text-slate-500 shrink-0">FIFO</span>
                  <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-400 rounded-full transition-all duration-700"
                      style={{ width: `${fifoPct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right tabular-nums font-semibold text-slate-600">
                    {item.fifo} {item.unit || "min"}
                  </span>
                </div>

                {/* Optimized Row */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-mono text-blue-600 font-semibold shrink-0">OPTIMIZED</span>
                  <div className="flex-1 h-3.5 bg-blue-50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-700"
                      style={{ width: `${optPct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right tabular-nums font-bold text-blue-600">
                    {item.optimized} {item.unit || "min"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ComparisonChart;
