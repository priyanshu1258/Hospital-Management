"use client";

import * as React from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MultiDeptQueueResponse {
  snapshot?: Array<{
    position: number;
    estimatedWaitMin: number;
    score: number;
    entry: {
      _id: string;
      tokenNumber: number;
      tokenDate: string;
      priority: 0 | 1 | 2 | 3;
      type: "walkin" | "appointment";
      status: "waiting" | "called" | "in_consult" | "done" | "no_show";
      enqueuedAt: string;
      patientId?: { name: string; hospitalId: string };
      departmentId?: { _id: string; name: string; code: string };
      doctorId?: { specialization: string };
    };
  }>;
}

export default function AdminQueuePage() {
  const [selectedDeptFilter, setSelectedDeptFilter] = React.useState<string>("all");

  const { data, mutate, isValidating } = useSWR<MultiDeptQueueResponse>(
    "/api/queue?dept=all",
    fetcher,
    { refreshInterval: 5000 }
  );

  const entries = data?.snapshot || [];

  const filteredEntries = React.useMemo(() => {
    if (selectedDeptFilter === "all") return entries;
    return entries.filter(
      (item) => item.entry.departmentId?.code?.toUpperCase() === selectedDeptFilter.toUpperCase()
    );
  }, [entries, selectedDeptFilter]);

  const urgentCount = entries.filter(
    (e) => e.entry.priority === 0 || e.entry.priority === 1
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
            Central Hospital Queue Monitor
            {isValidating && (
              <span className="text-xs font-normal text-blue-600 animate-pulse">
                (Syncing...)
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time algorithmic dispatch tracking across all hospital OPD departments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Overview Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 bg-white p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Total In Queue
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {entries.length}
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <ListOrdered className="h-5 w-5" />
          </div>
        </Card>

        <Card className="border-slate-200 bg-white p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Emergency & Urgent (P0/P1)
            </span>
            <div className="text-2xl font-bold text-red-600 mt-1">
              {urgentCount}
            </div>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </Card>

        <Card className="border-slate-200 bg-white p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Average Algorithmic Wait
            </span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              12.4m
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Clock className="h-5 w-5" />
          </div>
        </Card>
      </div>

      {/* Department Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { code: "all", label: "All Departments" },
          { code: "CARD", label: "Cardiology" },
          { code: "NEURO", label: "Neurology" },
          { code: "ORTHO", label: "Orthopedics" },
          { code: "GENM", label: "General Medicine" },
        ].map((tab) => (
          <Button
            key={tab.code}
            size="sm"
            variant={selectedDeptFilter === tab.code ? "default" : "outline"}
            onClick={() => setSelectedDeptFilter(tab.code)}
            className={cn(
              "rounded-full text-xs shrink-0 cursor-pointer",
              selectedDeptFilter === tab.code
                ? "bg-blue-600 text-white"
                : "text-slate-600 border-slate-200"
            )}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Main Multi-Dept Queue Table */}
      <Card className="border-slate-200 shadow-xs overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900">
            Active Triage Queue Roster
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {filteredEntries.length} Enqueued
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {filteredEntries.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No patients are currently in the queue for this department.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Rank #</th>
                    <th className="py-3 px-4">Token</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Triage Score</th>
                    <th className="py-3 px-4">Est. Wait</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map((row) => (
                    <tr key={row.entry._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-500">
                        #{row.position}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        Token #{row.entry.tokenNumber}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800 block">
                          {row.entry.patientId?.name || "Patient"}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {row.entry.patientId?.hospitalId || "Registered"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {row.entry.departmentId?.name || "OPD Clinic"}
                      </td>
                      <td className="py-3 px-4">
                        <PriorityBadge priority={row.entry.priority} />
                      </td>
                      <td className="py-3 px-4 capitalize">
                        <Badge variant="outline" className="text-[10px]">
                          {row.entry.type}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={row.entry.status as any} />
                      </td>
                      <td className="py-3 px-4 font-mono text-blue-600 font-semibold">
                        {row.score} pts
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        {row.estimatedWaitMin}m
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
