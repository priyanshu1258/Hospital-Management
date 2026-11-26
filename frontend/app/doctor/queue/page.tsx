"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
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
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { cn } from "@/lib/utils";
import { Phone, UserCheck, Clock, AlertTriangle, Play, RefreshCw, FileText } from "lucide-react";

interface QueueResponse {
  snapshot?: Array<{
    position: number;
    estimatedWaitMin: number;
    score: number;
    entry: {
      _id: string;
      tokenNumber: number;
      priority: 0 | 1 | 2 | 3;
      status: "waiting" | "called" | "in_consult" | "done" | "no_show";
      type: "walkin" | "appointment";
      patientId?: { _id: string; name: string; hospitalId?: string };
      departmentId?: { name: string; code: string };
      calledAt?: string;
      createdAt: string;
    };
  }>;
}

export default function DoctorQueuePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCallingNext, setIsCallingNext] = React.useState(false);

  const { data: queueData, mutate, isLoading, isValidating } = useSWR<QueueResponse>(
    "/api/queue",
    fetcher,
    { refreshInterval: 5000 }
  );

  const snapshot = queueData?.snapshot || [];
  const waitingCount = snapshot.filter((s) => s.entry.status === "waiting").length;
  const calledCount = snapshot.filter((s) => s.entry.status === "called").length;
  const inConsultCount = snapshot.filter((s) => s.entry.status === "in_consult").length;

  const currentPatient = snapshot.find(
    (s) => s.entry.status === "in_consult" || s.entry.status === "called"
  );

  const handleCallNext = async () => {
    try {
      setIsCallingNext(true);
      const res = await fetch("/api/queue/next", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to advance queue");
      }

      if (data.queueEntry) {
        toast({
          title: "Patient Called",
          description: `Token #${data.queueEntry.tokenNumber} (${data.patient?.name || "Patient"}) called to chamber.`,
          variant: "success",
        });
        router.push(`/doctor/consultation/${data.queueEntry._id}`);
      } else {
        toast({
          title: "Queue Empty",
          description: "No patients are currently waiting.",
          variant: "default",
        });
      }

      await mutate();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to call next patient";
      toast({
        title: "Call Next Failed",
        description: msg,
        variant: "error",
      });
    } finally {
      setIsCallingNext(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Department Queue Dispatcher
            </h1>
            {isValidating && (
              <span className="text-xs text-blue-600 animate-pulse font-normal">
                (Syncing...)
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time algorithmic queue prioritization based on urgency and aging score.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          {currentPatient ? (
            <Button
              asChild
              className="gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold cursor-pointer"
            >
              <Link href={`/doctor/consultation/${currentPatient.entry._id}`}>
                <FileText className="h-4 w-4" />
                Resume (#{currentPatient.entry.tokenNumber})
              </Link>
            </Button>
          ) : (
            <Button
              onClick={handleCallNext}
              disabled={isCallingNext}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
              aria-label="Call next patient"
            >
              <Play className={cn("h-4 w-4 fill-current", isCallingNext && "animate-spin")} />
              {isCallingNext ? "Calling..." : "Call Next Patient"}
            </Button>
          )}
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-2.5">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {waitingCount}
              </p>
              <p className="text-xs text-slate-500">Waiting Patients</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5">
              <Phone className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {calledCount}
              </p>
              <p className="text-xs text-slate-500">Called to Chamber</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-2.5">
              <UserCheck className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {inConsultCount}
              </p>
              <p className="text-xs text-slate-500">In Active Consultation</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Active Patient */}
      {currentPatient && (
        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-purple-800">
              Active Consultation Chamber
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600 text-lg font-bold text-white tabular-nums shadow-sm">
                #{currentPatient.entry.tokenNumber}
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {currentPatient.entry.patientId?.name || "Active Patient"}
                </p>
                <p className="text-xs text-slate-500">
                  Hospital ID: {currentPatient.entry.patientId?.hospitalId || "N/A"} •
                  Priority Score: {currentPatient.score}
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="gap-2 bg-purple-600 hover:bg-purple-700">
              <Link href={`/doctor/consultation/${currentPatient.entry._id}`}>
                <FileText className="h-4 w-4" />
                Resume Consultation
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Queue Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-slate-900">
            Active Priority Queue
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {snapshot.length} total entries
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {snapshot.length === 0 && !isLoading ? (
            <EmptyState
              icon={<Clock className="h-6 w-6" />}
              title="Queue is Clear"
              description="No patients are currently waiting for consultation in this department."
              action={{
                label: "Call Next Patient",
                onClick: handleCallNext,
              }}
              className="m-6 border-dashed"
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70">
                    <TableHead className="w-20 font-semibold text-slate-700">Token</TableHead>
                    <TableHead className="font-semibold text-slate-700">Patient</TableHead>
                    <TableHead className="font-semibold text-slate-700">Priority</TableHead>
                    <TableHead className="font-semibold text-slate-700">Status</TableHead>
                    <TableHead className="font-semibold text-slate-700">Type</TableHead>
                    <TableHead className="text-right font-semibold text-slate-700">Est. Wait</TableHead>
                    <TableHead className="text-right font-semibold text-slate-700">Priority Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {snapshot.map(({ entry, estimatedWaitMin, score }) => (
                    <TableRow key={entry._id} className="hover:bg-slate-50/80">
                      <TableCell className="font-mono font-bold text-slate-900 tabular-nums">
                        #{entry.tokenNumber}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {entry.patientId?.name || "Patient"}
                        {entry.priority === 0 && (
                          <AlertTriangle className="ml-1.5 inline h-3.5 w-3.5 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={entry.priority} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={entry.status} />
                      </TableCell>
                      <TableCell className="capitalize text-xs text-slate-600">
                        {entry.type === "walkin" ? "Walk-in" : "Appointment"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs font-semibold text-slate-700">
                        {estimatedWaitMin} mins
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-blue-600">
                        {score}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
