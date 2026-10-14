"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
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
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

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
    };
  }>;
}

export default function DoctorDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCallingNext, setIsCallingNext] = React.useState(false);

  // Poll live queue every 5s
  const { data: queueData, mutate: mutateQueue, isValidating } = useSWR<QueueResponse>(
    "/api/queue",
    fetcher,
    { refreshInterval: 5000 }
  );

  const snapshot = queueData?.snapshot || [];

  // Identify called or active in-consultation patient
  const activeConsultation = snapshot.find(
    (s) => s.entry.status === "called" || s.entry.status === "in_consult"
  );

  const waitingPatients = snapshot.filter((s) => s.entry.status === "waiting");
  const urgentCount = waitingPatients.filter(
    (s) => s.entry.priority === 0 || s.entry.priority === 1
  ).length;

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
          description: `Token #${data.queueEntry.tokenNumber} (${data.patient?.name || "Patient"}) has been called to your consultation chamber.`,
          variant: "success",
        });
        router.push(`/doctor/consultation/${data.queueEntry._id}`);
      } else {
        toast({
          title: "Queue Empty",
          description: "No patients are currently waiting in the queue.",
          variant: "default",
        });
      }

      await mutateQueue();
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

  const queueTableItems: QueueTableItem[] = snapshot.map((item) => ({
    id: item.entry._id,
    tokenNumber: item.entry.tokenNumber,
    patientName: item.entry.patientId?.name || "Patient",
    priority: item.entry.priority,
    status: item.entry.status as any,
    type: item.entry.type,
    waitTimeMin: item.estimatedWaitMin,
    department: item.entry.departmentId?.name || "Cardiology OPD",
  }));

  return (
    <div className="space-y-6">
      {/* Header bar with Status & Call Next Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Doctor Workstation
            </h1>
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
              Station Available
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Department: <strong className="text-slate-800">Cardiology OPD</strong> • Room:{" "}
            <strong className="text-slate-800">302</strong> • System:{" "}
            <strong className="text-slate-800">MediQueue Real-Time Triage</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="lg"
            onClick={handleCallNext}
            disabled={isCallingNext}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            <Play className={cn("h-4 w-4 fill-current", isCallingNext && "animate-spin")} />
            {isCallingNext ? "Advancing Queue..." : "Call Next Patient"}
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Waiting in Queue"
          value={waitingPatients.length.toString()}
          icon={<Users className="h-5 w-5" />}
          changeLabel={`${urgentCount} urgent priority`}
        />
        <KpiCard
          title="Active in Chambers"
          value={activeConsultation ? "1" : "0"}
          icon={<UserCheck className="h-5 w-5" />}
          trend="up"
          changeLabel={activeConsultation ? "Session in progress" : "Station idle"}
        />
        <KpiCard
          title="Avg Consultation"
          value="11.8m"
          icon={<Clock className="h-5 w-5" />}
          changeLabel="Target: 12.0m"
        />
        <KpiCard
          title="Urgent Triage (P0/P1)"
          value={urgentCount.toString()}
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
          className={cn(urgentCount > 0 ? "border-red-100 bg-red-50/20" : "")}
          changeLabel="High priority cases"
        />
      </div>

      {/* "Now Seeing" Hero Card */}
      {activeConsultation ? (
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50/70 via-white to-slate-50 shadow-sm overflow-hidden">
          <div className="bg-purple-600 px-6 py-2.5 text-white flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">
              Current Patient In Consultation Chamber
            </span>
            <Badge className="bg-white/90 text-purple-900 border-none text-[11px] font-bold">
              Active Call
            </Badge>
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-white font-bold text-xl tabular-nums shadow-sm">
                  #{activeConsultation.entry.tokenNumber}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {activeConsultation.entry.patientId?.name || "Active Patient"}
                    </h3>
                    <PriorityBadge priority={activeConsultation.entry.priority} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Hospital ID:{" "}
                    <strong className="text-slate-700">
                      {activeConsultation.entry.patientId?.hospitalId || "Registered"}
                    </strong>{" "}
                    • Priority Score: {activeConsultation.score}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button asChild className="bg-purple-600 hover:bg-purple-700 font-semibold text-xs">
                  <Link href={`/doctor/consultation/${activeConsultation.entry._id}`}>
                    <FileText className="mr-1.5 h-4 w-4" />
                    Open Consultation Form
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Live Queue Table with Priority Badges */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              OPD Department Live Queue
              {isValidating && (
                <span className="text-xs font-normal text-blue-600 animate-pulse">
                  (Syncing...)
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500">
              Live algorithmic queue prioritized by clinical urgency and aging fairness score.
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            {waitingPatients.length} Waiting
          </Badge>
        </div>

        {queueTableItems.length === 0 ? (
          <Card className="p-12 text-center border-dashed border-slate-300">
            <Users className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800 text-base">
              No Patients Currently in Queue
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              When patients join or are triaged, they will appear here in dynamic prioritized order.
            </p>
          </Card>
        ) : (
          <QueueTable entries={queueTableItems} />
        )}
      </div>
    </div>
  );
}
