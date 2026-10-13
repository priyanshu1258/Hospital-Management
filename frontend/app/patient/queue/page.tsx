"use client";

import * as React from "react";
import { QueueTable, type QueueTableItem } from "@/components/queue/QueueTable";
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  CheckCircle2,
  PhoneCall,
  UserCheck,
  Building,
  RefreshCw,
  AlertTriangle,
  MapPin,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mockQueue: QueueTableItem[] = [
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
    isCurrentUser: true,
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
  {
    id: "q-6",
    tokenNumber: 44,
    patientName: "Vijay Joshi",
    priority: 3,
    status: "waiting",
    type: "walkin",
    waitTimeMin: 30,
    department: "Cardiology",
  },
];

export default function PatientQueuePage() {
  const [currentStep, setCurrentStep] = React.useState(2); // 1: Registered, 2: Waiting, 3: Called, 4: In Consultation, 5: Done
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const steps = [
    { num: 1, label: "Registered", desc: "Token Issued", icon: CheckCircle2 },
    { num: 2, label: "Waiting", desc: "In Queue (Position #2)", icon: Clock },
    { num: 3, label: "Called", desc: "Proceed to Room", icon: PhoneCall },
    { num: 4, label: "In Consultation", desc: "Doctor Session", icon: UserCheck },
    { num: 5, label: "Done", desc: "Rx & Discharge", icon: CheckCircle2 },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Live Queue Tracker
            </h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
              Live Sync (5s)
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Department: <strong className="text-slate-800">Cardiology OPD</strong> • Physician:{" "}
            <strong className="text-slate-800">Dr. Priya Sharma</strong> (Room 302)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="text-slate-600 gap-1.5"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh Queue
          </Button>
        </div>
      </div>

      {/* Stepper Card */}
      <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Patient Consultation Journey
          </span>
          <span className="text-xs font-bold text-blue-600">
            Token C-042 • Ravi Kumar
          </span>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-5 gap-2 relative">
            {steps.map((s, idx) => {
              const isPast = s.num < currentStep;
              const isCurrent = s.num === currentStep;

              return (
                <div key={s.num} className="flex flex-col items-center text-center relative z-10">
                  <div
                    className={cn(
                      "flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full text-xs sm:text-sm font-bold transition-all shadow-xs",
                      isPast && "bg-emerald-600 text-white",
                      isCurrent && "bg-blue-600 text-white ring-4 ring-blue-100",
                      !isPast && !isCurrent && "bg-slate-100 text-slate-400"
                    )}
                  >
                    {isPast ? "✓" : s.num}
                  </div>
                  <p
                    className={cn(
                      "text-xs sm:text-sm font-semibold mt-2.5",
                      isCurrent ? "text-blue-600" : isPast ? "text-slate-900" : "text-slate-400"
                    )}
                  >
                    {s.label}
                    {isCurrent && (
                      <span className="block text-[10px] text-blue-600 font-bold uppercase">(YOU)</span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500 hidden sm:block mt-0.5">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Current Position Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-lg tabular-nums">
              #2
            </div>
            <div>
              <p className="text-xs text-blue-700 font-semibold uppercase tracking-wider">Queue Position</p>
              <p className="text-xl font-bold text-slate-900">2 Patients Ahead</p>
              <p className="text-xs text-slate-500 mt-0.5">Est. wait: ~14 minutes</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Now In Room</p>
              <p className="text-xl font-bold text-slate-900">Token C-039</p>
              <p className="text-xs text-slate-500 mt-0.5">Dr. Priya Sharma • Room 302</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Volume2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Audio Bell Ready</p>
              <p className="text-base font-bold text-slate-900">Stay Nearby Desk</p>
              <p className="text-xs text-slate-500 mt-0.5">Alert will ring on your phone</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Department Queue Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Cardiology Department — Real-time Queue
          </h2>
          <span className="text-xs text-slate-500">6 patients waiting</span>
        </div>
        <QueueTable entries={mockQueue} highlightCurrentUserId="q-4" />
      </div>
    </div>
  );
}
