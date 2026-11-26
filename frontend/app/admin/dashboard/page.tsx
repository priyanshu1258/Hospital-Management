"use client";

import * as React from "react";
import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { KpiCard } from "@/components/common/KpiCard";
import { DeptLoadChart } from "@/components/charts/DeptLoadChart";
import { PeakHoursHeatmap } from "@/components/charts/PeakHoursHeatmap";
import { UtilizationChart } from "@/components/charts/UtilizationChart";
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  Clock,
  Activity,
  CheckCircle2,
  AlertCircle,
  Building,
  UserCheck,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyticsResponse {
  summary: {
    totalPatients: number;
    activeInQueue: number;
    completedConsultations: number;
    avgWaitMin: number;
    avgConsultMin: number;
    abandonmentRate: number;
  };
  peakHours: Array<{ hour: number; label: string; count: number }>;
  deptWorkload: Array<{
    departmentId: string;
    name: string;
    code: string;
    total: number;
    waiting: number;
    completed: number;
    noShows: number;
  }>;
  doctorUtilization: Array<{
    doctorId: string;
    doctorName: string;
    department: string;
    status: "available" | "busy" | "offline";
    patientsSeen: number;
    utilizationRate: number;
  }>;
}

interface MultiDeptQueueResponse {
  departments?: Array<{
    department: { _id: string; name: string; code: string };
    snapshot: Array<{
      position: number;
      estimatedWaitMin: number;
      score: number;
      entry: {
        _id: string;
        tokenNumber: number;
        priority: 0 | 1 | 2 | 3;
        status: string;
        patientId?: { name: string; hospitalId: string };
        doctorId?: { specialization: string };
      };
    }>;
    waitingCount: number;
  }>;
  snapshot?: Array<{
    position: number;
    estimatedWaitMin: number;
    entry: {
      _id: string;
      tokenNumber: number;
      priority: 0 | 1 | 2 | 3;
      status: string;
      patientId?: { name: string; hospitalId: string };
      departmentId?: { name: string; code: string };
    };
  }>;
}

export default function AdminDashboardPage() {
  const { data: analytics, mutate: mutateAnalytics } = useSWR<AnalyticsResponse>(
    "/api/analytics",
    fetcher,
    { refreshInterval: 5000 }
  );

  const { data: queueData, mutate: mutateQueue, isValidating } = useSWR<MultiDeptQueueResponse>(
    "/api/queue?dept=all",
    fetcher,
    { refreshInterval: 5000 }
  );

  const summary = analytics?.summary || {
    totalPatients: 20,
    activeInQueue: 5,
    completedConsultations: 10,
    avgWaitMin: 14.5,
    avgConsultMin: 11.8,
    abandonmentRate: 4.8,
  };

  const peakHours = analytics?.peakHours || [];
  const deptWorkload = (analytics?.deptWorkload || []).map((d) => ({
    department: d.name,
    waiting: d.waiting,
    inConsult: 1,
    completed: d.completed,
  }));

  const doctorUtilization = (analytics?.doctorUtilization || []).map((doc) => ({
    name: doc.doctorName,
    department: doc.department,
    utilizationPct: doc.utilizationRate,
    patientsServed: doc.patientsSeen,
    status: doc.status,
  }));

  const liveQueueEntries = (queueData?.snapshot || []).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
            Hospital Operations & Queue Command Center
            {isValidating && (
              <span className="text-xs font-normal text-blue-600 animate-pulse">
                (Live Polling...)
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time outpatient throughput, clinical queue load, and physician utilization metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              mutateAnalytics();
              mutateQueue();
            }}
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh Data
          </Button>
          <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Link href="/admin/analytics">Detailed Evaluation & Reports</Link>
          </Button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Total Hospital Arrivals"
          value={summary.totalPatients.toString()}
          icon={<Users className="h-5 w-5" />}
          changeLabel="Clinical records"
        />
        <KpiCard
          title="Active in Triage Queue"
          value={summary.activeInQueue.toString()}
          icon={<Clock className="h-5 w-5" />}
          changeLabel="Real-time waiting"
        />
        <KpiCard
          title="Completed Consultations"
          value={summary.completedConsultations.toString()}
          icon={<CheckCircle2 className="h-5 w-5" />}
          trend="up"
          changeLabel="OPD visits finalized"
        />
        <KpiCard
          title="Average Wait Time"
          value={`${summary.avgWaitMin}m`}
          icon={<TrendingUp className="h-5 w-5" />}
          changeLabel="Algorithmic dispatch"
        />
        <KpiCard
          title="Queue Abandonment Rate"
          value={`${summary.abandonmentRate}%`}
          icon={<AlertCircle className="h-5 w-5 text-amber-600" />}
          changeLabel="No-shows reaped"
        />
      </div>

      {/* Operational Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Arrivals Heatmap */}
        <Card className="border-slate-200 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">
              Peak Hours Arrival Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PeakHoursHeatmap data={peakHours} />
          </CardContent>
        </Card>

        {/* Department Queue Load */}
        <Card className="border-slate-200 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">
              Department Triage Workload
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DeptLoadChart data={deptLoadData.length > 0 ? deptLoadData : deptWorkload} />
          </CardContent>
        </Card>
      </div>

      {/* Doctor Utilization Chart & Live Queue Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="border-slate-200 shadow-xs h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold text-slate-900">
                Physician Shift Utilization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <UtilizationChart
                data={doctorUtilization.length > 0 ? doctorUtilization : doctorUtilizationData}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-xs h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">
                Live Multi-Department Queue Monitor
              </CardTitle>
              <Button asChild variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                <Link href="/admin/queue">
                  View Full Roster <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Token</th>
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Est. Wait</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {liveQueueEntries.map((row) => (
                      <tr key={row.entry._id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          #{row.entry.tokenNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium">
                          {row.entry.patientId?.name || "Patient"}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {row.entry.departmentId?.name || "Cardiology OPD"}
                        </td>
                        <td className="py-3 px-4">
                          <PriorityBadge priority={row.entry.priority} />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={row.entry.status as any} />
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-mono">
                          {row.estimatedWaitMin}m
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const deptLoadData = [
  { department: "Cardiology", waiting: 8, inConsult: 2, completed: 24 },
  { department: "Neurology", waiting: 5, inConsult: 1, completed: 16 },
  { department: "Orthopedics", waiting: 6, inConsult: 1, completed: 19 },
  { department: "General Medicine", waiting: 10, inConsult: 2, completed: 38 },
];

const doctorUtilizationData = [
  { name: "Dr. Priya Sharma", department: "Cardiology", utilizationPct: 88, patientsServed: 18, status: "busy" as const },
  { name: "Dr. Sanjay Patel", department: "Neurology", utilizationPct: 82, patientsServed: 14, status: "busy" as const },
  { name: "Dr. Vikram Singh", department: "Orthopedics", utilizationPct: 76, patientsServed: 16, status: "available" as const },
  { name: "Dr. Rajesh Kumar", department: "Gen. Med", utilizationPct: 92, patientsServed: 24, status: "busy" as const },
  { name: "Dr. Anjali Gupta", department: "Gen. Med", utilizationPct: 84, patientsServed: 20, status: "available" as const },
];
