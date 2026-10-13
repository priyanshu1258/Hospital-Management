"use client";

import * as React from "react";
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ListOrdered,
  Clock,
  AlertTriangle,
  UserCheck,
  Shield,
  Filter,
  RefreshCw,
  MoreVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminQueueRow {
  id: string;
  token: string;
  patient: string;
  department: string;
  priority: 0 | 1 | 2 | 3;
  type: "walkin" | "appointment";
  status: "waiting" | "called" | "in_consult" | "done" | "no_show";
  waitTimeMin: number;
  doctor: string;
  arrivedAt: string;
}

const allQueueEntries: AdminQueueRow[] = [
  {
    id: "aq-1",
    token: "NEURO-015",
    patient: "Kamal Hassan",
    department: "Neurology",
    priority: 0,
    type: "walkin",
    status: "in_consult",
    waitTimeMin: 4,
    doctor: "Dr. Sanjay Patel",
    arrivedAt: "09:40 AM",
  },
  {
    id: "aq-2",
    token: "CARD-040",
    patient: "Meena Patel",
    department: "Cardiology",
    priority: 1,
    type: "appointment",
    status: "called",
    waitTimeMin: 7,
    doctor: "Dr. Priya Sharma",
    arrivedAt: "09:45 AM",
  },
  {
    id: "aq-3",
    token: "ORTHO-028",
    patient: "Pooja Verma",
    department: "Orthopedics",
    priority: 1,
    type: "walkin",
    status: "waiting",
    waitTimeMin: 12,
    doctor: "Dr. Vikram Singh",
    arrivedAt: "09:48 AM",
  },
  {
    id: "aq-4",
    token: "CARD-042",
    patient: "Ravi Kumar",
    department: "Cardiology",
    priority: 2,
    type: "walkin",
    status: "waiting",
    waitTimeMin: 14,
    doctor: "Dr. Priya Sharma",
    arrivedAt: "09:50 AM",
  },
  {
    id: "aq-5",
    token: "GEN-064",
    patient: "Mohan Lal",
    department: "General Medicine",
    priority: 2,
    type: "appointment",
    status: "waiting",
    waitTimeMin: 19,
    doctor: "Dr. Rajesh Kumar",
    arrivedAt: "09:35 AM",
  },
  {
    id: "aq-6",
    token: "CARD-043",
    patient: "Anita Roy",
    department: "Cardiology",
    priority: 3,
    type: "walkin",
    status: "waiting",
    waitTimeMin: 22,
    doctor: "Dr. Priya Sharma",
    arrivedAt: "09:52 AM",
  },
  {
    id: "aq-7",
    token: "GEN-065",
    patient: "Vijay Joshi",
    department: "General Medicine",
    priority: 3,
    type: "walkin",
    status: "waiting",
    waitTimeMin: 28,
    doctor: "Dr. Anjali Gupta",
    arrivedAt: "09:30 AM",
  },
  {
    id: "aq-8",
    token: "ORTHO-029",
    patient: "Deepak Chawla",
    department: "Orthopedics",
    priority: 3,
    type: "appointment",
    status: "waiting",
    waitTimeMin: 32,
    doctor: "Dr. Vikram Singh",
    arrivedAt: "09:25 AM",
  },
];

export default function AdminQueuePage() {
  const [selectedDept, setSelectedDept] = React.useState("all");

  const filteredEntries =
    selectedDept === "all"
      ? allQueueEntries
      : allQueueEntries.filter(
          (e) => e.department.toLowerCase() === selectedDept.toLowerCase()
        );

  const totalInQueue = allQueueEntries.filter((e) => e.status === "waiting").length;
  const avgWait = Math.round(
    allQueueEntries.reduce((acc, curr) => acc + curr.waitTimeMin, 0) / allQueueEntries.length
  );
  const longestWait = Math.max(...allQueueEntries.map((e) => e.waitTimeMin));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Cross-Department Queue Control
            </h1>
            <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs font-semibold">
              Admin Override Enabled
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time multi-lane queue surveillance with emergency triage priority adjustment
          </p>
        </div>

        <Button variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh Snapshot
        </Button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <ListOrdered className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">{totalInQueue}</p>
              <p className="text-xs text-slate-500">Currently Waiting Across Hospital</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">{avgWait} min</p>
              <p className="text-xs text-slate-500">Hospital-wide Mean Waiting Time</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">{longestWait} min</p>
              <p className="text-xs text-slate-500">Maximum Waiting Duration (P3 Routine)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department Tabs */}
      <div className="flex flex-wrap gap-2 pb-2">
        {["all", "cardiology", "neurology", "orthopedics", "general medicine"].map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDept(dept)}
            className={cn(
              "rounded-lg px-4 py-2 text-xs font-semibold capitalize transition-all",
              selectedDept === dept
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            {dept === "all" ? "All Departments" : dept}
          </button>
        ))}
      </div>

      {/* Main Queue Table */}
      <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <tr>
                  <th className="p-3.5">Token</th>
                  <th className="p-3.5">Patient Name</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Intake Type</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Current Wait</th>
                  <th className="p-3.5">Assigned Doctor</th>
                  <th className="p-3.5">Arrived At</th>
                  <th className="p-3.5 text-right">Triage Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 font-mono font-bold text-slate-900">{row.token}</td>
                    <td className="p-3.5 font-medium text-slate-900">{row.patient}</td>
                    <td className="p-3.5 text-slate-700">{row.department}</td>
                    <td className="p-3.5">
                      <PriorityBadge priority={row.priority} />
                    </td>
                    <td className="p-3.5 capitalize text-slate-600">{row.type}</td>
                    <td className="p-3.5">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="p-3.5 font-mono font-bold text-slate-900 tabular-nums">
                      {row.waitTimeMin} min
                    </td>
                    <td className="p-3.5 text-slate-700">{row.doctor}</td>
                    <td className="p-3.5 text-slate-500 tabular-nums">{row.arrivedAt}</td>
                    <td className="p-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px] text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => alert(`Adjust priority for ${row.patient}`)}
                      >
                        Adjust P0-P3
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
