"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KpiCard } from "@/components/common/KpiCard";
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";
import { QueueTable, type QueueTableItem } from "@/components/queue/QueueTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  UserCheck,
  Calendar,
  FileText,
  Activity,
  ArrowRight,
  PhoneForwarded,
} from "lucide-react";

const doctorQueue: QueueTableItem[] = [
  {
    id: "q-1",
    tokenNumber: 39,
    patientName: "Sanjay Singhal",
    priority: 0,
    status: "in_consult",
    type: "walkin",
    waitTimeMin: 0,
    department: "Cardiology",
  },
  {
    id: "q-2",
    tokenNumber: 40,
    patientName: "Meena Patel",
    priority: 1,
    status: "called",
    type: "appointment",
    waitTimeMin: 2,
    department: "Cardiology",
  },
  {
    id: "q-3",
    tokenNumber: 41,
    patientName: "Harish Gupta",
    priority: 2,
    status: "waiting",
    type: "appointment",
    waitTimeMin: 8,
    department: "Cardiology",
  },
  {
    id: "q-4",
    tokenNumber: 42,
    patientName: "Ravi Kumar",
    priority: 2,
    status: "waiting",
    type: "walkin",
    waitTimeMin: 14,
    department: "Cardiology",
  },
  {
    id: "q-5",
    tokenNumber: 43,
    patientName: "Anita Roy",
    priority: 3,
    status: "waiting",
    type: "walkin",
    waitTimeMin: 22,
    department: "Cardiology",
  },
];

export default function DoctorDashboardPage() {
  const router = useRouter();

  const handleCallNext = () => {
    // Navigate to consultation with next patient in line
    router.push("/doctor/consultation/V-2025-0099");
  };

  return (
    <div className="space-y-6">
      {/* Header bar with Status & Call Next Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Dr. Priya Sharma, MD
            </h1>
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
              Station Available
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Department: <strong className="text-slate-800">Cardiology OPD</strong> • Room:{" "}
            <strong className="text-slate-800">302</strong> • Reg No:{" "}
            <strong className="text-slate-800">MCI-2018-4421</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="lg"
            onClick={handleCallNext}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-md shadow-emerald-600/20"
          >
            <Play className="h-4 w-4 fill-current" />
            Call Next Patient (C-040)
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Waiting in Queue"
          value="5"
          icon={<Users className="h-5 w-5" />}
          changeLabel="2 urgent priority"
        />
        <KpiCard
          title="Consultations Today"
          value="18"
          icon={<UserCheck className="h-5 w-5" />}
          change={12}
          trend="up"
          changeLabel="On track for 30"
        />
        <KpiCard
          title="Avg Consult Time"
          value="11.4m"
          icon={<Clock className="h-5 w-5" />}
          changeLabel="Target: 12.0m"
        />
        <KpiCard
          title="Urgent Cases (P0/P1)"
          value="2"
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
          className="border-red-100 bg-red-50/20"
          changeLabel="Emergency flagged"
        />
      </div>

      {/* "Now Seeing" Hero Card */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50/70 via-white to-slate-50 shadow-sm overflow-hidden">
        <div className="bg-purple-600 px-6 py-2.5 text-white flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider">
            Current Patient In Consultation Room
          </span>
          <Badge className="bg-white/90 text-purple-900 border-none text-[11px] font-bold">
            Active Now (8m elapsed)
          </Badge>
        </div>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white font-bold text-xl tabular-nums shadow-sm">
                C-039
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">Sanjay Singhal</h3>
                  <PriorityBadge priority={0} />
                </div>
                <p className="text-xs text-slate-500">
                  Hospital ID: <strong className="text-slate-700">HSP-2025-00088</strong> • Male, 54 Yrs • Room 302
                </p>
                <p className="text-xs text-slate-600 font-medium">
                  Complaint: Severe retrosternal chest pain radiating to left arm with diaphoresis.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button asChild variant="outline" size="sm">
                <Link href="/doctor/patient/HSP-2025-00088">
                  <FileText className="mr-1.5 h-4 w-4" />
                  View History
                </Link>
              </Button>
              <Button asChild size="sm" className="bg-purple-600 hover:bg-purple-700">
                <Link href="/doctor/consultation/V-2025-0098">
                  <Activity className="mr-1.5 h-4 w-4" />
                  Open Consultation Form
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Section: Live Queue Stream */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Department Waiting Stream
            </h2>
            <p className="text-xs text-slate-500">
              Ranked dynamically by MediQueue Algorithm (Priority + Waiting Age + Service Time)
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/doctor/queue">Full Screen Queue</Link>
          </Button>
        </div>

        <QueueTable
          entries={doctorQueue}
          showCallNext={true}
          onCallNext={(entry) => {
            router.push(`/doctor/consultation/V-2025-${entry.tokenNumber}`);
          }}
        />
      </div>

      {/* Recent Completed Consultations */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900">
            Recently Discharged Patients Today
          </CardTitle>
          <span className="text-xs text-slate-500">18 total consultations</span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            <div className="p-4 flex items-center justify-between hover:bg-slate-50/50 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-slate-900">C-038</span>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">Sunil Mehta</p>
                  <p className="text-slate-500">Hypertension Follow-up • Rx: Telmisartan 40mg</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-400">09:45 AM</span>
                <span className="block font-semibold text-emerald-600">Completed (12m)</span>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between hover:bg-slate-50/50 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-slate-900">C-037</span>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">Kavita Deshmukh</p>
                  <p className="text-slate-500">Palpitations & Anxiety • ECG Ordered</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-400">09:30 AM</span>
                <span className="block font-semibold text-emerald-600">Completed (14m)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
