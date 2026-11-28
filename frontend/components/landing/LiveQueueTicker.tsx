"use client";

import * as React from "react";
import { Activity, RefreshCw, Clock, Users, ArrowUpRight, Flame, CheckCircle2 } from "lucide-react";

export interface DepartmentTickerItem {
  name: string;
  code: string;
  waitingCount: number;
  avgWaitMin: number;
  activeDoctors: number;
  status: "normal" | "busy" | "emergency" | "fast";
  statusLabel: string;
}

const DEFAULT_DEPARTMENTS: DepartmentTickerItem[] = [
  {
    name: "Cardiology",
    code: "CARD",
    waitingCount: 3,
    avgWaitMin: 12,
    activeDoctors: 2,
    status: "normal",
    statusLabel: "Optimal Flow",
  },
  {
    name: "Emergency & Trauma",
    code: "EMRG",
    waitingCount: 1,
    avgWaitMin: 2,
    activeDoctors: 3,
    status: "emergency",
    statusLabel: "Priority 0 Direct",
  },
  {
    name: "Pediatrics",
    code: "PED",
    waitingCount: 5,
    avgWaitMin: 18,
    activeDoctors: 2,
    status: "busy",
    statusLabel: "Moderate Queue",
  },
  {
    name: "Orthopedics",
    code: "ORTH",
    waitingCount: 2,
    avgWaitMin: 8,
    activeDoctors: 2,
    status: "fast",
    statusLabel: "Fast Track",
  },
  {
    name: "General Medicine",
    code: "GEN",
    waitingCount: 6,
    avgWaitMin: 21,
    activeDoctors: 3,
    status: "busy",
    statusLabel: "3 Doctors Active",
  },
  {
    name: "Neurology",
    code: "NEUR",
    waitingCount: 1,
    avgWaitMin: 14,
    activeDoctors: 1,
    status: "normal",
    statusLabel: "Consulting Room 4",
  },
];

interface LiveQueueTickerProps {
  onSelectDepartment?: (deptName: string) => void;
}

export function LiveQueueTicker({ onSelectDepartment }: LiveQueueTickerProps) {
  const [departments, setDepartments] = React.useState<DepartmentTickerItem[]>(DEFAULT_DEPARTMENTS);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [lastUpdated, setLastUpdated] = React.useState<string>("Just now");
  const [activeFilter, setActiveFilter] = React.useState<string>("all");

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Simulate minor queue fluctuations
      setDepartments((prev) =>
        prev.map((dept) => {
          const delta = Math.floor(Math.random() * 3) - 1; // -1, 0, or +1
          const newWaiting = Math.max(0, dept.waitingCount + delta);
          const newWaitTime = Math.max(2, Math.round(newWaiting * 4.5 + Math.random() * 2));
          return {
            ...dept,
            waitingCount: newWaiting,
            avgWaitMin: dept.status === "emergency" ? 2 : newWaitTime,
          };
        })
      );
      const now = new Date();
      setLastUpdated(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setIsRefreshing(false);
    }, 600);
  };

  const filteredDepts = departments.filter((dept) => {
    if (activeFilter === "emergency") return dept.status === "emergency";
    if (activeFilter === "busy") return dept.status === "busy";
    if (activeFilter === "fast") return dept.status === "fast";
    return true;
  });

  return (
    <section id="live-queue" className="border-b border-slate-200/90 bg-slate-900 text-slate-100 py-3.5 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Ticker Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-semibold uppercase tracking-wider text-slate-300">
              Live Department Queue Telemetry
            </span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="hidden sm:inline text-slate-400 text-[11px]">
              Synced: <span className="text-slate-300 font-mono">{lastUpdated}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter buttons */}
            <div className="hidden md:flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[11px]">
              <button
                onClick={() => setActiveFilter("all")}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  activeFilter === "all" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                All Departments
              </button>
              <button
                onClick={() => setActiveFilter("emergency")}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  activeFilter === "emergency" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Emergency
              </button>
              <button
                onClick={() => setActiveFilter("fast")}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  activeFilter === "fast" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Fast Track
              </button>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-slate-300 hover:text-white transition-all text-xs border border-slate-700 disabled:opacity-50"
              title="Poll simulated queue updates"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin text-blue-400" : ""}`} />
              <span>{isRefreshing ? "Updating..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* Department Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-3">
          {filteredDepts.map((dept) => (
            <div
              key={dept.name}
              onClick={() => onSelectDepartment?.(dept.name)}
              className="group relative cursor-pointer rounded-lg border border-slate-800 bg-slate-800/60 p-2.5 transition-all hover:border-blue-500 hover:bg-slate-800 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-slate-200 group-hover:text-blue-400 transition-colors truncate">
                  {dept.name}
                </span>
                <ArrowUpRight className="h-3 w-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="text-xl font-bold font-mono text-white tabular-nums">
                    {dept.waitingCount}
                  </span>
                  <span className="text-[10px] text-slate-400 ml-1">in queue</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-emerald-400 font-mono">
                    ~{dept.avgWaitMin}m
                  </span>
                  <span className="text-[10px] text-slate-500 block">est. wait</span>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-800/80">
                <span className="flex items-center gap-1">
                  <Users className="h-2.5 w-2.5 text-slate-400" />
                  {dept.activeDoctors} docs
                </span>
                <span
                  className={`font-medium ${
                    dept.status === "emergency"
                      ? "text-red-400"
                      : dept.status === "busy"
                      ? "text-amber-400"
                      : "text-slate-400"
                  }`}
                >
                  {dept.statusLabel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
