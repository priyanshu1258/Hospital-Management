"use client";

import * as React from "react";
import Link from "next/link";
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

const deptLoadData = [
  { department: "Cardiology", waiting: 8, inConsult: 2, completed: 24 },
  { department: "Neurology", waiting: 5, inConsult: 1, completed: 16 },
  { department: "Orthopedics", waiting: 6, inConsult: 1, completed: 19 },
  { department: "General Medicine", waiting: 10, inConsult: 2, completed: 38 },
];

const peakHoursData = [
  { hour: 8, count: 6 },
  { hour: 9, count: 18 },
  { hour: 10, count: 32 },
  { hour: 11, count: 28 },
  { hour: 12, count: 22 },
  { hour: 13, count: 12 },
  { hour: 14, count: 15 },
  { hour: 15, count: 24 },
  { hour: 16, count: 20 },
  { hour: 17, count: 14 },
  { hour: 18, count: 8 },
  { hour: 19, count: 4 },
];

const doctorUtilizationData = [
  { name: "Dr. Priya Sharma", department: "Cardiology", utilizationPct: 88, patientsServed: 18, status: "busy" as const },
  { name: "Dr. Sanjay Patel", department: "Neurology", utilizationPct: 82, patientsServed: 14, status: "busy" as const },
  { name: "Dr. Vikram Singh", department: "Orthopedics", utilizationPct: 76, patientsServed: 16, status: "available" as const },
  { name: "Dr. Rajesh Kumar", department: "Gen. Med", utilizationPct: 92, patientsServed: 24, status: "busy" as const },
  { name: "Dr. Anjali Gupta", department: "Gen. Med", utilizationPct: 84, patientsServed: 20, status: "available" as const },
];

const liveQueueEntries = [
  { token: "CARD-042", patient: "Ravi Kumar", dept: "Cardiology", priority: 2, status: "waiting", waitTime: "14m", doctor: "Dr. Sharma" },
  { token: "NEURO-015", patient: "Kamal Hassan", dept: "Neurology", priority: 0, status: "in_consult", waitTime: "3m", doctor: "Dr. Patel" },
  { token: "ORTHO-028", patient: "Pooja Verma", dept: "Orthopedics", priority: 1, status: "called", waitTime: "7m", doctor: "Dr. Singh" },
  { token: "GEN-064", patient: "Mohan Lal", dept: "General Medicine", priority: 3, status: "waiting", waitTime: "24m", doctor: "Dr. Kumar" },
  { token: "CARD-043", patient: "Anita Roy", dept: "Cardiology", priority: 3, status: "waiting", waitTime: "22m", doctor: "Dr. Sharma" },
];

const recentActivityFeed = [
  { text: "Patient Ravi Kumar joined Cardiology queue (Token CARD-042)", time: "2 min ago", type: "join" },
  { text: "Dr. Sharma completed consultation for Token CARD-041", time: "5 min ago", type: "complete" },
  { text: "No-Show Reaper auto-freed Token ORTHO-026 after 5m timeout", time: "11 min ago", type: "reap" },
  { text: "Emergency P0 override set by Triage Nurse for Kamal Hassan", time: "18 min ago", type: "override" },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Hospital Operational Command
            </h1>
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
              Live Telemetry Active
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time OPD throughput, department workloads, and queue fair-allocation engine
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/queue">Manage Live Queues</Link>
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" asChild>
            <Link href="/admin/analytics">View Deep Analytics</Link>
          </Button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Total OPD Intake"
          value="142"
          change={12}
          trend="up"
          changeLabel="vs yesterday"
          icon={<Users className="h-5 w-5" />}
        />
        <KpiCard
          title="Active in Queue"
          value="29"
          changeLabel="4 departments"
          icon={<Activity className="h-5 w-5" />}
        />
        <KpiCard
          title="Avg Wait Time"
          value="16.8m"
          change={-31}
          trend="down"
          changeLabel="Target: <20m (Optimal)"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          title="Doctor Utilization"
          value="84.2%"
          change={6}
          trend="up"
          changeLabel="5 stations active"
          icon={<UserCheck className="h-5 w-5" />}
        />
        <KpiCard
          title="No-Shows Reaped"
          value="4"
          changeLabel="5-min auto reaper"
          icon={<ShieldAlert className="h-5 w-5 text-amber-600" />}
          className="border-amber-200/80 bg-amber-50/20"
        />
      </div>

      {/* Charts Grid: Dept Load + Peak Hours Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeptLoadChart data={deptLoadData} />
        <PeakHoursHeatmap data={peakHoursData} />
      </div>

      {/* Live Queue Monitor & Doctor Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Queue Stream */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  Live Queue Telemetry Across OPD
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Showing cross-department priority streaming</p>
              </div>
              <Button asChild variant="outline" size="sm" className="h-8 text-xs">
                <Link href="/admin/queue">View Full Stream</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <tr>
                      <th className="p-3">Token</th>
                      <th className="p-3">Patient</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Priority</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Wait</th>
                      <th className="p-3">Assigned MD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {liveQueueEntries.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-bold text-slate-900">{row.token}</td>
                        <td className="p-3 font-medium text-slate-900">{row.patient}</td>
                        <td className="p-3 text-slate-600">{row.dept}</td>
                        <td className="p-3">
                          <PriorityBadge priority={row.priority} />
                        </td>
                        <td className="p-3">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="p-3 font-mono font-semibold text-slate-700">{row.waitTime}</td>
                        <td className="p-3 text-slate-700 font-medium">{row.doctor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Doctor Utilization */}
        <div className="lg:col-span-1 space-y-6">
          <UtilizationChart data={doctorUtilizationData} />

          {/* Activity Feed */}
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center justify-between">
                <span>Recent System Events</span>
                <span className="text-[10px] text-slate-400 font-normal">Audit Log Active</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {recentActivityFeed.map((event, idx) => (
                <div key={idx} className="text-xs space-y-1 pb-2 border-b border-slate-100 last:border-none last:pb-0">
                  <p className="text-slate-800 font-medium leading-relaxed">{event.text}</p>
                  <p className="text-[10px] text-slate-400">{event.time}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
