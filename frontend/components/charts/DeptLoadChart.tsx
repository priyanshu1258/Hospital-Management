"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DeptLoadItem {
  department: string;
  waiting: number;
  inConsult: number;
  completed: number;
}

export interface DeptLoadChartProps {
  data: DeptLoadItem[];
  title?: string;
  className?: string;
}

export function DeptLoadChart({
  data,
  title = "Department Workload & Queue Status",
  className,
}: DeptLoadChartProps) {
  const maxTotal = Math.max(
    ...data.map((d) => d.waiting + d.inConsult + d.completed),
    1
  );

  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-500 inline-block" />
            <span>Waiting</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-blue-600 inline-block" />
            <span>In Consultation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500 inline-block" />
            <span>Completed</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {data.map((item, idx) => {
          const total = item.waiting + item.inConsult + item.completed;
          const waitPct = (item.waiting / maxTotal) * 100;
          const consultPct = (item.inConsult / maxTotal) * 100;
          const compPct = (item.completed / maxTotal) * 100;

          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-800">{item.department}</span>
                <span className="text-slate-500 tabular-nums">Total: {total}</span>
              </div>
              <div className="h-5 w-full bg-slate-100 rounded-md overflow-hidden flex">
                <div
                  className="bg-amber-500 h-full transition-all duration-500"
                  style={{ width: `${waitPct}%` }}
                  title={`Waiting: ${item.waiting}`}
                />
                <div
                  className="bg-blue-600 h-full transition-all duration-500"
                  style={{ width: `${consultPct}%` }}
                  title={`In Consult: ${item.inConsult}`}
                />
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${compPct}%` }}
                  title={`Completed: ${item.completed}`}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{item.waiting} waiting</span>
                <span>{item.inConsult} active</span>
                <span>{item.completed} done</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DeptLoadChart;
