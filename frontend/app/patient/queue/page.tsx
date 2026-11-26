"use client";

import * as React from "react";
import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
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
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QueueResponse {
  myEntry?: {
    _id: string;
    tokenNumber: number;
    tokenDate: string;
    priority: number;
    status: "waiting" | "called" | "in_consult" | "done" | "no_show";
    estimatedWaitMin?: number;
    departmentId?: { _id: string; name: string; code: string };
    doctorId?: { _id: string; specialization: string };
  } | null;
  snapshot?: Array<{
    position: number;
    estimatedWaitMin: number;
    score: number;
    entry: {
      _id: string;
      tokenNumber: number;
      priority: number;
      status: string;
      type: "walkin" | "appointment";
      patientId?: { _id: string; name: string };
      departmentId?: { name: string; code: string };
    };
  }>;
}

export default function PatientQueuePage() {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // SWR polling every 5s
  const { data, mutate, isValidating } = useSWR<QueueResponse>("/api/queue", fetcher, {
    refreshInterval: 5000,
  });

  const myEntry = data?.myEntry;
  const snapshot = data?.snapshot || [];

  // Determine current stepper index based on active queue status
  const currentStep = React.useMemo(() => {
    if (!myEntry) return 1;
    switch (myEntry.status) {
      case "waiting":
        return 2;
      case "called":
        return 3;
      case "in_consult":
        return 4;
      case "done":
        return 5;
      default:
        return 2;
    }
  }, [myEntry]);

  // Position calculation
  const currentPosition = React.useMemo(() => {
    if (!myEntry || !snapshot.length) return 1;
    const found = snapshot.find((s) => s.entry._id === myEntry._id);
    return found ? found.position : 1;
  }, [myEntry, snapshot]);

  const steps = [
    { num: 1, label: "Registered", desc: "Token Issued", icon: CheckCircle2 },
    { num: 2, label: "Waiting", desc: `Position #${currentPosition}`, icon: Clock },
    { num: 3, label: "Called", desc: "Proceed to Room", icon: PhoneCall },
    { num: 4, label: "In Consultation", desc: "Doctor Session", icon: UserCheck },
    { num: 5, label: "Done", desc: "Rx & Discharge", icon: CheckCircle2 },
  ];

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await mutate();
    setIsRefreshing(false);
    toast({
      title: "Queue Synced",
      description: "Live queue positions updated with the triage server.",
      variant: "default",
    });
  };

  // Map snapshot to QueueTableItem format
  const queueTableItems: QueueTableItem[] = React.useMemo(() => {
    return snapshot.map((item) => {
      const isMe = Boolean(myEntry && item.entry._id === myEntry._id);
      return {
        id: item.entry._id,
        tokenNumber: item.entry.tokenNumber,
        patientName: isMe
          ? "YOU (Current User)"
          : item.entry.patientId?.name || "Patient",
        priority: item.entry.priority as 0 | 1 | 2 | 3,
        status: item.entry.status as any,
        type: item.entry.type,
        waitTimeMin: item.estimatedWaitMin,
        department: item.entry.departmentId?.name || "OPD Clinic",
        isCurrentUser: isMe,
      };
    });
  }, [snapshot, myEntry]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
            Live Queue Tracking
            {isValidating && (
              <span className="text-xs font-normal text-blue-600 animate-pulse">
                (Syncing...)
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time algorithmic triage queue updates powered by MediQueue Engine.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="text-slate-700"
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/patient/dashboard">
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </div>

      {/* Stepper Card */}
      <Card className="border-slate-200 shadow-xs overflow-hidden">
        <CardHeader className="bg-slate-50/70 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Your Consultation Status
              </span>
              {myEntry && (
                <Badge className="bg-blue-600 text-white text-xs">
                  Token #{myEntry.tokenNumber}
                </Badge>
              )}
            </div>
            {myEntry?.departmentId && (
              <div className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                <Building className="h-3.5 w-3.5 text-slate-400" />
                {myEntry.departmentId.name} ({myEntry.departmentId.code})
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Responsive Stepper */}
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-5 left-6 right-6 hidden md:block h-0.5 bg-slate-200 -z-0" />

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
              {steps.map((s) => {
                const isPassed = currentStep > s.num;
                const isCurrent = currentStep === s.num;
                const IconComponent = s.icon;

                return (
                  <div
                    key={s.num}
                    className="flex md:flex-col items-center md:items-center text-left md:text-center gap-3 md:gap-2"
                  >
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-all border-2",
                        isPassed && "bg-emerald-600 border-emerald-600 text-white shadow-xs",
                        isCurrent && "bg-blue-600 border-blue-600 text-white ring-4 ring-blue-100 shadow-xs animate-bounce-subtle",
                        !isPassed && !isCurrent && "bg-white border-slate-300 text-slate-400"
                      )}
                    >
                      {isPassed ? <CheckCircle2 className="h-5 w-5" /> : <IconComponent className="h-5 w-5" />}
                    </div>

                    <div>
                      <div
                        className={cn(
                          "text-sm font-semibold",
                          isCurrent && "text-blue-600 font-bold",
                          isPassed && "text-slate-900",
                          !isPassed && !isCurrent && "text-slate-400"
                        )}
                      >
                        {s.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {s.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stepper Callout when called */}
          {myEntry?.status === "called" && (
            <div className="mt-6 rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Volume2 className="h-6 w-6 text-emerald-600 shrink-0 animate-bounce" />
                <div>
                  <div className="font-bold text-emerald-950 text-sm">
                    Token #{myEntry.tokenNumber} is now being called!
                  </div>
                  <div className="text-xs text-emerald-800">
                    Please proceed immediately to the consultation chamber.
                  </div>
                </div>
              </div>
              <Badge className="bg-emerald-600 text-white text-xs px-3 py-1 shrink-0">
                Proceed Now
              </Badge>
            </div>
          )}

          {/* Stepper Callout when in consultation */}
          {myEntry?.status === "in_consult" && (
            <div className="mt-6 rounded-lg bg-purple-50 border border-purple-200 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <UserCheck className="h-6 w-6 text-purple-600 shrink-0 animate-pulse" />
                <div>
                  <div className="font-bold text-purple-950 text-sm">
                    Consultation in Session with Attending Physician
                  </div>
                  <div className="text-xs text-purple-800">
                    Your consultation is actively in progress in the chamber.
                  </div>
                </div>
              </div>
              <Badge className="bg-purple-600 text-white text-xs px-3 py-1 shrink-0">
                In Session
              </Badge>
            </div>
          )}

          {/* Stepper Callout when completed */}
          {myEntry?.status === "done" && (
            <div className="mt-6 rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-bold text-emerald-950 text-sm">
                    Consultation Completed & Discharged!
                  </div>
                  <div className="text-xs text-emerald-800">
                    Your encounter has concluded and prescriptions are available in your history.
                  </div>
                </div>
              </div>
              <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shrink-0 cursor-pointer">
                <Link href="/patient/history">View Prescription</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content: Live Queue Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Department Queue Roster
            </h2>
            <p className="text-xs text-slate-500">
              Ordered dynamically using fair priority scoring (incorporating waiting-time aging term).
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            {queueTableItems.length} Waiting Patients
          </Badge>
        </div>

        {queueTableItems.length === 0 ? (
          <Card className="p-12 text-center border-dashed border-slate-300">
            <Clock className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800 text-base">
              Queue is Currently Clear
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              There are no patients waiting in this department queue right now.
            </p>
            <Button asChild size="sm" className="mt-4 bg-blue-600 hover:bg-blue-700">
              <Link href="/patient/dashboard">Join OPD Queue</Link>
            </Button>
          </Card>
        ) : (
          <QueueTable entries={queueTableItems} />
        )}
      </div>
    </div>
  );
}
