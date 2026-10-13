"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export interface DoctorUtilizationItem {
  name: string;
  department: string;
  utilizationPct: number;
  patientsServed: number;
  status: "available" | "busy" | "offline";
}

export interface UtilizationChartProps {
  data: DoctorUtilizationItem[];
  title?: string;
  className?: string;
}

export function UtilizationChart({
  data,
  title = "Doctor Workload & Station Utilization",
  className,
}: UtilizationChartProps) {
  const getProgressColor = (pct: number) => {
    if (pct >= 85) return "bg-red-500";
    if (pct >= 70) return "bg-blue-600";
    return "bg-amber-500";
  };

  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      <h3 className="text-base font-semibold text-slate-900 mb-4">{title}</h3>
      <div className="space-y-4">
        {data.map((doc, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="font-semibold text-slate-900">{doc.name}</span>
                <span className="text-slate-500 ml-1.5 font-normal">({doc.department})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-[11px]">{doc.patientsServed} patients</span>
                <span className="font-bold text-slate-900 tabular-nums">{doc.utilizationPct}%</span>
              </div>
            </div>

            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-700", getProgressColor(doc.utilizationPct))}
                style={{ width: `${doc.utilizationPct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default UtilizationChart;
