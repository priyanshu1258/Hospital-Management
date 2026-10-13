"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PeakHourItem {
  hour: number;
  count: number;
}

export interface PeakHoursHeatmapProps {
  data: PeakHourItem[];
  title?: string;
  className?: string;
}

export function PeakHoursHeatmap({
  data,
  title = "Peak Arrival Hours (24h Heatmap)",
  className,
}: PeakHoursHeatmapProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  // Format 0-23 hours into readable time
  const formatHour = (h: number) => {
    if (h === 0) return "12 AM";
    if (h === 12) return "12 PM";
    return h < 12 ? `${h} AM` : `${h - 12} PM`;
  };

  const getColorClass = (count: number) => {
    const ratio = count / maxCount;
    if (ratio === 0) return "bg-slate-100 text-slate-400";
    if (ratio < 0.25) return "bg-blue-100 text-blue-800";
    if (ratio < 0.5) return "bg-blue-300 text-blue-900";
    if (ratio < 0.75) return "bg-blue-500 text-white";
    return "bg-blue-700 text-white font-bold";
  };

  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Low</span>
          <div className="flex gap-0.5">
            <span className="h-3 w-3 rounded-xs bg-slate-100 border border-slate-200" />
            <span className="h-3 w-3 rounded-xs bg-blue-100" />
            <span className="h-3 w-3 rounded-xs bg-blue-300" />
            <span className="h-3 w-3 rounded-xs bg-blue-500" />
            <span className="h-3 w-3 rounded-xs bg-blue-700" />
          </div>
          <span>Peak</span>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
        {data.map((item) => (
          <div
            key={item.hour}
            title={`${formatHour(item.hour)}: ${item.count} arrivals`}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-md transition-all hover:scale-105 cursor-pointer text-center",
              getColorClass(item.count)
            )}
          >
            <span className="text-[10px] uppercase tracking-tighter opacity-80">
              {formatHour(item.hour).replace(" ", "")}
            </span>
            <span className="text-xs font-bold tabular-nums mt-0.5">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PeakHoursHeatmap;
