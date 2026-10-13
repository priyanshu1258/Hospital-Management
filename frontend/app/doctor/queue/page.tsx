"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Phone, UserCheck, Clock, AlertTriangle } from "lucide-react";

const PRIORITY_CONFIG: Record<
  number,
  { label: string; className: string }
> = {
  0: { label: "P0 — Emergency", className: "bg-red-100 text-red-700 border-red-200" },
  1: { label: "P1 — Urgent", className: "bg-amber-100 text-amber-700 border-amber-200" },
  2: { label: "P2 — Standard", className: "bg-blue-100 text-blue-700 border-blue-200" },
  3: { label: "P3 — Low", className: "bg-slate-100 text-slate-700 border-slate-200" },
};

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  waiting: { label: "Waiting", className: "bg-amber-100 text-amber-700" },
  called: { label: "Called", className: "bg-blue-100 text-blue-700" },
  in_consult: { label: "In Consultation", className: "bg-purple-100 text-purple-700" },
  done: { label: "Done", className: "bg-green-100 text-green-700" },
  no_show: { label: "No Show", className: "bg-red-100 text-red-700" },
};

interface QueueEntry {
  id: string;
  tokenNumber: number;
  patientName: string;
  priority: number;
  status: string;
  type: string;
  waitTime: number;
  arrivalTime: string;
}

const queueEntries: QueueEntry[] = [
  { id: "1", tokenNumber: 42, patientName: "Ravi Kumar", priority: 0, status: "in_consult", type: "walkin", waitTime: 5, arrivalTime: "09:15 AM" },
  { id: "2", tokenNumber: 43, patientName: "Priya Sharma", priority: 1, status: "called", type: "appointment", waitTime: 12, arrivalTime: "09:22 AM" },
  { id: "3", tokenNumber: 44, patientName: "Anil Verma", priority: 2, status: "waiting", type: "walkin", waitTime: 18, arrivalTime: "09:30 AM" },
  { id: "4", tokenNumber: 45, patientName: "Meena Devi", priority: 2, status: "waiting", type: "appointment", waitTime: 22, arrivalTime: "09:35 AM" },
  { id: "5", tokenNumber: 46, patientName: "Suresh Patel", priority: 3, status: "waiting", type: "walkin", waitTime: 28, arrivalTime: "09:40 AM" },
  { id: "6", tokenNumber: 47, patientName: "Lakshmi Iyer", priority: 3, status: "waiting", type: "walkin", waitTime: 32, arrivalTime: "09:48 AM" },
];

export default function DoctorQueuePage() {
  const waitingCount = queueEntries.filter((e) => e.status === "waiting").length;
  const calledCount = queueEntries.filter((e) => e.status === "called").length;
  const currentPatient = queueEntries.find((e) => e.status === "in_consult");

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Department Queue
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Cardiology — Real-time queue management
          </p>
        </div>
        <Button className="gap-2" aria-label="Call next patient">
          <Phone className="h-4 w-4" />
          Call Next Patient
        </Button>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-2">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {waitingCount}
              </p>
              <p className="text-xs text-slate-500">Waiting</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2">
              <Phone className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {calledCount}
              </p>
              <p className="text-xs text-slate-500">Called</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2">
              <UserCheck className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {currentPatient ? 1 : 0}
              </p>
              <p className="text-xs text-slate-500">In Consultation</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Patient */}
      {currentPatient && (
        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">
              Now Seeing
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-lg font-bold text-purple-700 tabular-nums">
                {currentPatient.tokenNumber}
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {currentPatient.patientName}
                </p>
                <p className="text-sm text-slate-500">
                  Token C-{String(currentPatient.tokenNumber).padStart(3, "0")}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <UserCheck className="h-4 w-4" />
              Complete
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Queue Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Token</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Wait</TableHead>
                <TableHead className="text-right">Arrived</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queueEntries.map((entry, idx) => {
                const priorityCfg =
                  PRIORITY_CONFIG[entry.priority] ?? PRIORITY_CONFIG[3];
                const statusCfg =
                  STATUS_CONFIG[entry.status] ?? STATUS_CONFIG["waiting"];
                return (
                  <TableRow
                    key={entry.id}
                    className={cn(
                      idx % 2 === 0 ? "bg-white" : "bg-slate-50/50",
                      entry.status === "in_consult" && "bg-purple-50/30"
                    )}
                  >
                    <TableCell className="font-mono font-semibold tabular-nums">
                      C-{String(entry.tokenNumber).padStart(3, "0")}
                    </TableCell>
                    <TableCell className="font-medium">
                      {entry.patientName}
                      {entry.priority === 0 && (
                        <AlertTriangle className="ml-1.5 inline h-3.5 w-3.5 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn("text-xs", priorityCfg.className)}
                      >
                        {priorityCfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "text-xs rounded-full",
                          statusCfg.className
                        )}
                      >
                        {statusCfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize text-sm text-slate-600">
                      {entry.type === "walkin" ? "Walk-in" : "Appointment"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {entry.waitTime} min
                    </TableCell>
                    <TableCell className="text-right text-sm text-slate-500">
                      {entry.arrivalTime}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
