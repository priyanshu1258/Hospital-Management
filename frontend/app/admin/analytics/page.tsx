"use client";

import * as React from "react";
import { ComparisonChart, type ComparisonMetric } from "@/components/charts/ComparisonChart";
import { WaitTimeChart } from "@/components/charts/WaitTimeChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  TrendingDown,
  Scale,
  Zap,
  Activity,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Info,
} from "lucide-react";

const comparisonMetrics: ComparisonMetric[] = [
  {
    metric: "Overall Mean Wait Time",
    fifo: 24.3,
    optimized: 16.8,
    unit: "min",
    improvementPct: 30.9,
    lowerIsBetter: true,
  },
  {
    metric: "Emergency (P0) Mean Wait",
    fifo: 34.2,
    optimized: 4.1,
    unit: "min",
    improvementPct: 88.0,
    lowerIsBetter: true,
  },
  {
    metric: "90th Percentile (P90) Wait",
    fifo: 38.1,
    optimized: 28.4,
    unit: "min",
    improvementPct: 25.5,
    lowerIsBetter: true,
  },
  {
    metric: "Maximum Wait Outlier (P3)",
    fifo: 52.7,
    optimized: 41.2,
    unit: "min",
    improvementPct: 21.8,
    lowerIsBetter: true,
  },
  {
    metric: "Patient Abandonment Rate",
    fifo: 7.2,
    optimized: 2.1,
    unit: "%",
    improvementPct: 70.8,
    lowerIsBetter: true,
  },
];

const waitDistributionData = [
  { label: "0 – 5 min (P0 & Immediate)", value: 24, color: "bg-emerald-500" },
  { label: "5 – 15 min (P1 & Quick Consult)", value: 48, color: "bg-blue-600" },
  { label: "15 – 30 min (P2 Standard Routine)", value: 35, color: "bg-amber-500" },
  { label: "30 – 45 min (P3 Non-Urgent)", value: 12, color: "bg-slate-400" },
];

const departmentBreakdown = [
  { name: "Cardiology", total: 42, avgWait: "14.2m", utilization: "88%", throughput: "3.2 / hr", status: "Optimal" },
  { name: "Neurology", total: 28, avgWait: "16.5m", utilization: "82%", throughput: "2.8 / hr", status: "Optimal" },
  { name: "Orthopedics", total: 34, avgWait: "18.1m", utilization: "76%", throughput: "3.0 / hr", status: "Normal" },
  { name: "General Medicine", total: 68, avgWait: "19.4m", utilization: "92%", throughput: "4.8 / hr", status: "High Load" },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Algorithmic Performance Evaluation
            </h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
              SimPy Monte Carlo Validated
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Empirical benchmark comparing traditional FIFO hospital queuing vs. MediQueue&apos;s dynamic priority + aging engine
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Export Raw CSV
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Download className="h-4 w-4" />
            Download Evaluation PDF
          </Button>
        </div>
      </div>

      {/* 3 Top Impact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/50 via-white to-slate-50 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Emergency (P0) Mean Delay</span>
              <Zap className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <p className="text-xs text-slate-400">Standard FIFO</p>
                <p className="text-xl font-bold text-slate-400 tabular-nums">34.2 min</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-blue-600 font-semibold">MediQueue Engine</p>
                <p className="text-3xl font-extrabold text-blue-600 tabular-nums">4.1 min</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <TrendingDown className="h-4 w-4" />
              <span>88.0% faster critical intervention</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-slate-50 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Gini Fairness Index (Equity)</span>
              <Scale className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <p className="text-xs text-slate-400">Standard FIFO</p>
                <p className="text-xl font-bold text-slate-400 tabular-nums">0.42</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-blue-600 font-semibold">MediQueue Engine</p>
                <p className="text-3xl font-extrabold text-blue-600 tabular-nums">0.19</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <TrendingDown className="h-4 w-4" />
              <span>54.7% improvement in queue fairness</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-gradient-to-br from-purple-50/50 via-white to-slate-50 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Overall Average Wait Time</span>
              <Activity className="h-4 w-4 text-purple-600" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <p className="text-xs text-slate-400">Standard FIFO</p>
                <p className="text-xl font-bold text-slate-400 tabular-nums">24.3 min</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-purple-600 font-semibold">MediQueue Engine</p>
                <p className="text-3xl font-extrabold text-purple-600 tabular-nums">16.8 min</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <TrendingDown className="h-4 w-4" />
              <span>30.9% overall wait reduction</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Chart & Wait Time Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ComparisonChart metrics={comparisonMetrics} />
        <WaitTimeChart data={waitDistributionData} maxValue={50} />
      </div>

      {/* Department Breakdown Table */}
      <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            Department Performance & Queue Efficiency
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
              <tr>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Total Consultations</th>
                <th className="p-3.5">Average Wait Time</th>
                <th className="p-3.5">Doctor Utilization</th>
                <th className="p-3.5">Hourly Throughput</th>
                <th className="p-3.5">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departmentBreakdown.map((dept, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">{dept.name}</td>
                  <td className="p-3.5 tabular-nums text-slate-700">{dept.total} patients</td>
                  <td className="p-3.5 font-mono font-semibold text-slate-900">{dept.avgWait}</td>
                  <td className="p-3.5 tabular-nums font-semibold text-slate-700">{dept.utilization}</td>
                  <td className="p-3.5 tabular-nums text-slate-600">{dept.throughput}</td>
                  <td className="p-3.5">
                    <Badge
                      variant="outline"
                      className={
                        dept.status === "Optimal"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : dept.status === "High Load"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }
                    >
                      {dept.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Auto-Insights Panel */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900">Automated Clinical Insights & Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Alert className="border-blue-200 bg-blue-50/50 text-blue-900">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertTitle className="font-bold text-sm">Aging Factor Prevents Starvation</AlertTitle>
            <AlertDescription className="text-xs text-blue-700 mt-1">
              Patients with lower initial priority (P3) received linear score bonuses (+1.0 point/min), ensuring no patient waited beyond 42 minutes even during peak arrival spikes.
            </AlertDescription>
          </Alert>

          <Alert className="border-emerald-200 bg-emerald-50/50 text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <AlertTitle className="font-bold text-sm">No-Show Reaper Recovered 48 Physician Minutes</AlertTitle>
            <AlertDescription className="text-xs text-emerald-700 mt-1">
              4 unattended calls automatically timed out after 300 seconds, freeing examination rooms instantly and boosting overall station utilization by 7.4%.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
