"use client";

import * as React from "react";
import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
import { TokenCard } from "@/components/queue/TokenCard";
import { KpiCard } from "@/components/common/KpiCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Clock,
  FileText,
  Activity,
  ArrowRight,
  AlertCircle,
  Pill,
  ChevronRight,
  Plus,
  RefreshCw,
  Building,
} from "lucide-react";

interface PatientMeResponse {
  patient: {
    _id: string;
    hospitalId: string;
    name: string;
    dob: string;
    gender: string;
    phone: string;
    abhaRef?: string;
  };
  visits: Array<{
    _id: string;
    diagnosis: string;
    complaint: string;
    startedAt: string;
    departmentId?: { name: string; code: string };
    doctorId?: { specialization: string; registrationNo: string };
    prescription?: Array<{ drug: string; dose: string; frequency: string; duration: string }>;
  }>;
  reports: Array<{
    _id: string;
    title: string;
    type: string;
    uploadedAt: string;
    fileUrl: string;
  }>;
}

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
      status: string;
      patientId?: { _id: string; name: string };
    };
  }>;
}

interface DepartmentsResponse {
  departments: Array<{
    _id: string;
    name: string;
    code: string;
    avgConsultationMin: number;
  }>;
}

export default function PatientDashboardPage() {
  const { toast } = useToast();
  const [isJoinOpen, setIsJoinOpen] = React.useState(false);
  const [selectedDept, setSelectedDept] = React.useState("");
  const [visitType, setVisitType] = React.useState<"walkin" | "appointment">("walkin");
  const [isJoining, setIsJoining] = React.useState(false);

  // Real-time SWR polling every 5 seconds
  const {
    data: queueData,
    error: queueError,
    mutate: mutateQueue,
    isLoading: isQueueLoading,
  } = useSWR<QueueResponse>("/api/queue", fetcher, {
    refreshInterval: 5000,
  });

  const {
    data: profileData,
    error: profileError,
    isLoading: isProfileLoading,
  } = useSWR<PatientMeResponse>("/api/patients/me", fetcher, {
    refreshInterval: 5000,
  });

  const { data: deptsData } = useSWR<DepartmentsResponse>("/api/departments", fetcher);

  const myEntry = queueData?.myEntry;
  const patient = profileData?.patient;
  const visits = profileData?.visits || [];
  const reports = profileData?.reports || [];

  // Determine queue position from snapshot
  const currentPosition = React.useMemo(() => {
    if (!myEntry || !queueData?.snapshot) return 1;
    const found = queueData.snapshot.find((s) => s.entry._id === myEntry._id);
    return found ? found.position : 1;
  }, [myEntry, queueData?.snapshot]);

  // Join Queue Action
  const handleJoinQueue = async () => {
    if (!selectedDept) {
      toast({
        title: "Validation Error",
        description: "Please select an OPD department to join the queue.",
        variant: "warning",
      });
      return;
    }

    try {
      setIsJoining(true);
      const res = await fetch("/api/queue/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: selectedDept,
          type: visitType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to join queue");
      }

      toast({
        title: "Queue Joined",
        description: `Successfully enqueued! Your token is #${data.queueEntry.tokenNumber}.`,
        variant: "success",
      });

      setIsJoinOpen(false);
      await mutateQueue();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error joining queue";
      toast({
        title: "Queue Join Failed",
        description: msg,
        variant: "error",
      });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Profile Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {patient ? `Namaste, ${patient.name}` : "Patient Portal"}
            </h1>
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
              Active Patient
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Hospital ID:{" "}
              <strong className="text-slate-700">
                {patient?.hospitalId || "Loading..."}
              </strong>
            </span>
            {patient?.abhaRef && (
              <>
                <span>•</span>
                <span>
                  ABHA: <strong className="text-slate-700">{patient.abhaRef}</strong>
                </span>
              </>
            )}
            <span>•</span>
            <span>
              Gender: <strong className="capitalize text-slate-700">{patient?.gender || "N/A"}</strong>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/patient/history">
              <Calendar className="mr-2 h-4 w-4" />
              History
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Link href="/patient/queue">
              <Clock className="mr-2 h-4 w-4" />
              Live Queue Tracking
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Active Queue Hero or Join CTA */}
      {myEntry ? (
        myEntry.status === "done" ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Activity className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <span className="font-semibold text-emerald-950">
                  Consultation Completed! Token #{myEntry.tokenNumber} finalized.
                </span>
                <p className="text-emerald-800 mt-0.5">
                  Department: {myEntry.departmentId?.name || "OPD Clinic"} • Your prescription and clinical notes are logged to your history.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" asChild variant="default" className="bg-emerald-600 hover:bg-emerald-700">
                <Link href="/patient/history">View Prescription</Link>
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsJoinOpen(true)}>
                New Visit
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Activity className="h-5 w-5 text-blue-600 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-sm">
                <span className="font-semibold text-blue-900">
                  {myEntry.status === "called"
                    ? `Your token #${myEntry.tokenNumber} has been CALLED!`
                    : myEntry.status === "in_consult"
                    ? `Token #${myEntry.tokenNumber} is currently in consultation`
                    : `Token #${myEntry.tokenNumber} is waiting at Position #${currentPosition}`}
                </span>
                <p className="text-blue-700 mt-0.5">
                  Department: {myEntry.departmentId?.name || "General OPD"} • Est. Wait:{" "}
                  {myEntry.estimatedWaitMin ?? 10} mins
                </p>
              </div>
            </div>
            <Button size="sm" asChild variant="default" className="bg-blue-600 hover:bg-blue-700 shrink-0">
              <Link href="/patient/queue">View Stepper</Link>
            </Button>
          </div>
        )
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Not currently in an OPD Queue
              </h3>
              <p className="text-sm text-slate-500">
                Select your clinical department to join the live triage queue.
              </p>
            </div>
          </div>

          <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Join OPD Queue
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join Hospital OPD Queue</DialogTitle>
                <DialogDescription>
                  Choose your consultation department and appointment preference to receive an instant queue token.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-3">
                <div className="space-y-2">
                  <Label htmlFor="dept-select">Department</Label>
                  <select
                    id="dept-select"
                    className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-hidden"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                  >
                    <option value="">-- Choose Department --</option>
                    {deptsData?.departments?.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.code}) - Avg {d.avgConsultationMin}m
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visit-type">Visit Type</Label>
                  <select
                    id="visit-type"
                    className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-hidden"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value as "walkin" | "appointment")}
                  >
                    <option value="walkin">Walk-in OPD</option>
                    <option value="appointment">Prior Appointment</option>
                  </select>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsJoinOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleJoinQueue}
                  disabled={isJoining}
                >
                  {isJoining ? "Generating Token..." : "Confirm & Join"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Hero Token Card + Quick KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          {myEntry ? (
            <TokenCard
              tokenNumber={myEntry.tokenNumber}
              departmentName={myEntry.departmentId?.name || "OPD Department"}
              departmentCode={myEntry.departmentId?.code || "OPD"}
              position={currentPosition}
              estimatedWaitMin={myEntry.estimatedWaitMin ?? 10}
              status={myEntry.status}
              doctorName={myEntry.doctorId?.specialization || "Attending Provider"}
            />
          ) : (
            <Card className="border-dashed border-slate-300 p-8 text-center flex flex-col items-center justify-center min-h-[260px] bg-slate-50/50">
              <Clock className="h-10 w-10 text-slate-400 mb-2" />
              <h4 className="font-semibold text-slate-800">No Active Token</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                You do not have any pending consultation tokens today.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setIsJoinOpen(true)}
              >
                Get Token
              </Button>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <KpiCard
            title="Total Consultations"
            value={visits.length.toString()}
            icon={<FileText className="h-5 w-5" />}
            changeLabel="Recorded visits"
          />
          <KpiCard
            title="Diagnostic Reports"
            value={reports.length.toString()}
            icon={<Activity className="h-5 w-5" />}
            changeLabel="Available online"
          />
          <KpiCard
            title="Active Prescriptions"
            value={
              visits.reduce(
                (sum, v) => sum + (v.prescription?.length || 0),
                0
              ).toString()
            }
            icon={<Pill className="h-5 w-5" />}
            changeLabel="Prescribed items"
          />
          <KpiCard
            title="Average Queue Wait"
            value="12m"
            icon={<Clock className="h-5 w-5" />}
            changeLabel="Hospital-wide median"
          />
        </div>
      </div>

      {/* Recent Visits & Reports Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Visits */}
        <Card className="border-slate-200 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Consultations
            </CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
              <Link href="/patient/history">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {visits.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No past consultations found.
              </div>
            ) : (
              visits.slice(0, 3).map((v) => (
                <div
                  key={v._id}
                  className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50/70 transition-colors flex items-start justify-between"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-sm text-slate-900">
                      {v.diagnosis}
                    </div>
                    <div className="text-xs text-slate-500">
                      {v.departmentId?.name || "OPD"} • {new Date(v.startedAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-600 line-clamp-1 italic">
                      "{v.complaint}"
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0">
                    Completed
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Diagnostic Reports */}
        <Card className="border-slate-200 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Diagnostic Reports
            </CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
              <Link href="/patient/reports">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {reports.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No diagnostic reports uploaded yet.
              </div>
            ) : (
              reports.slice(0, 3).map((r) => (
                <div
                  key={r._id}
                  className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50/70 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded bg-blue-50 text-blue-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium text-sm text-slate-900 line-clamp-1">
                        {r.title}
                      </div>
                      <div className="text-xs text-slate-500 uppercase">
                        {r.type} • {new Date(r.uploadedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="text-xs h-8">
                    <a href={r.fileUrl} target="_blank" rel="noopener noreferrer">
                      View
                    </a>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
