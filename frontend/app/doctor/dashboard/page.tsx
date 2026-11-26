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
  UserPlus,
  Calendar,
  FileText,
  Activity,
  ArrowRight,
  PhoneForwarded,
  RefreshCw,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

  // Poll doctor profile & current consultation state every 5s
  const { data: meData, mutate: mutateMe } = useSWR<{
    doctor: {
      _id: string;
      specialization: string;
      registrationNo: string;
      status: string;
      departmentId?: { name: string; code: string };
      userId?: { name: string; email: string };
    };
    activeQueueEntry?: {
      _id: string;
      tokenNumber: number;
      priority: 0 | 1 | 2 | 3;
      status: "waiting" | "called" | "in_consult" | "done" | "no_show";
      patientId?: { _id: string; name: string; hospitalId?: string };
    } | null;
    todayStats?: { visitsCompleted: number; waitingInDept: number };
  }>("/api/doctors/me", fetcher, { refreshInterval: 5000 });

  const snapshot = queueData?.snapshot || [];

  // Identify called or active in-consultation patient
  const activeConsultation = snapshot.find(
    (s) => s.entry.status === "called" || s.entry.status === "in_consult"
  );

  const currentActive =
    (meData?.activeQueueEntry
      ? {
          position: 0,
          score: 400,
          estimatedWaitMin: 0,
          entry: meData.activeQueueEntry,
        }
      : null) || activeConsultation;

  const waitingPatients = snapshot.filter((s) => s.entry.status === "waiting");
  const urgentCount = waitingPatients.filter(
    (s) => s.entry.priority === 0 || s.entry.priority === 1
  ).length;

  const [isPatientModalOpen, setIsPatientModalOpen] = React.useState(false);
  const [isRegisteringPatient, setIsRegisteringPatient] = React.useState(false);
  const [ptName, setPtName] = React.useState("");
  const [ptPhone, setPtPhone] = React.useState("");
  const [ptEmail, setPtEmail] = React.useState("");
  const [ptDob, setPtDob] = React.useState("1995-01-01");
  const [ptGender, setPtGender] = React.useState("male");
  const [ptAddress, setPtAddress] = React.useState("");
  const [ptEmergency, setPtEmergency] = React.useState("");
  const [ptAbha, setPtAbha] = React.useState("");

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegisteringPatient(true);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ptName.trim(),
          phone: ptPhone.trim(),
          email: ptEmail.trim() || undefined,
          dob: ptDob,
          gender: ptGender,
          address: ptAddress.trim() || undefined,
          emergencyContact: ptEmergency.trim() || undefined,
          abhaRef: ptAbha.trim() || undefined,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to register patient");
      }

      toast({
        title: "Patient Registered",
        description: `${resData.patient.name} registered with Hospital ID: ${resData.patient.hospitalId}`,
        variant: "success",
      });

      setIsPatientModalOpen(false);
      setPtName("");
      setPtPhone("");
      setPtEmail("");
      setPtAddress("");
      setPtEmergency("");
      setPtAbha("");
    } catch (err: unknown) {
      toast({
        title: "Registration Failed",
        description: err instanceof Error ? err.message : "Error registering patient",
        variant: "error",
      });
    } finally {
      setIsRegisteringPatient(false);
    }
  };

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
        await mutateMe();
        await mutateQueue();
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
    department: item.entry.departmentId?.name || meData?.doctor?.departmentId?.name || "OPD Clinic",
  }));

  return (
    <div className="space-y-6">
      {/* Header bar with Status & Call Next Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {meData?.doctor?.userId?.name ? `${meData.doctor.userId.name} Workstation` : "Doctor Workstation"}
            </h1>
            <Badge
              className={cn(
                "text-xs capitalize font-semibold",
                currentActive
                  ? "bg-purple-100 text-purple-800 border-purple-200"
                  : "bg-emerald-100 text-emerald-800 border-emerald-200"
              )}
            >
              {currentActive ? "Session In Progress" : "Station Available"}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Department: <strong className="text-slate-800">{meData?.doctor?.departmentId?.name || "Cardiology OPD"}</strong> • Specialization:{" "}
            <strong className="text-slate-800">{meData?.doctor?.specialization || "Clinical OPD"}</strong> • MCI:{" "}
            <strong className="text-slate-800">{meData?.doctor?.registrationNo || "Registered"}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Dialog open={isPatientModalOpen} onOpenChange={setIsPatientModalOpen}>
            <DialogTrigger asChild>
              <Button size="lg" variant="outline" className="text-slate-700 gap-1.5 cursor-pointer">
                <UserPlus className="h-4 w-4" />
                Register Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <form onSubmit={handleRegisterPatient}>
                <DialogHeader>
                  <DialogTitle>Register Walk-in Patient</DialogTitle>
                  <DialogDescription>
                    Create an official hospital patient profile and generate an atomic sequential Hospital ID.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3.5 py-4">
                  <div className="space-y-1">
                    <Label htmlFor="pt-name-doc">Full Name *</Label>
                    <Input
                      id="pt-name-doc"
                      placeholder="e.g. Ramesh Chandra"
                      value={ptName}
                      onChange={(e) => setPtName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-phone-doc">Phone Number *</Label>
                      <Input
                        id="pt-phone-doc"
                        type="tel"
                        placeholder="9876543210"
                        value={ptPhone}
                        onChange={(e) => setPtPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-email-doc">Email Address</Label>
                      <Input
                        id="pt-email-doc"
                        type="email"
                        placeholder="optional@test.com"
                        value={ptEmail}
                        onChange={(e) => setPtEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-dob-doc">Date of Birth</Label>
                      <Input
                        id="pt-dob-doc"
                        type="date"
                        value={ptDob}
                        onChange={(e) => setPtDob(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-gender-doc">Gender</Label>
                      <select
                        id="pt-gender-doc"
                        value={ptGender}
                        onChange={(e) => setPtGender(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="pt-address-doc">Residential Address</Label>
                    <Input
                      id="pt-address-doc"
                      placeholder="e.g. 14 MG Road, Bengaluru"
                      value={ptAddress}
                      onChange={(e) => setPtAddress(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-emg-doc">Emergency Contact</Label>
                      <Input
                        id="pt-emg-doc"
                        placeholder="Relative / Phone"
                        value={ptEmergency}
                        onChange={(e) => setPtEmergency(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-abha-doc">ABHA Health ID</Label>
                      <Input
                        id="pt-abha-doc"
                        placeholder="XX-XXXX-XXXX-XXXX"
                        value={ptAbha}
                        onChange={(e) => setPtAbha(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <DialogFooter className="gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsPatientModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isRegisteringPatient} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {isRegisteringPatient ? "Registering..." : "Save Patient"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {currentActive ? (
            <Button
              size="lg"
              asChild
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold gap-2 shadow-md shadow-purple-600/20 cursor-pointer"
            >
              <Link href={`/doctor/consultation/${currentActive.entry._id}`}>
                <FileText className="h-4 w-4" />
                Resume Consultation (#{currentActive.entry.tokenNumber})
              </Link>
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleCallNext}
              disabled={isCallingNext}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <Play className={cn("h-4 w-4 fill-current", isCallingNext && "animate-spin")} />
              {isCallingNext ? "Advancing Queue..." : "Call Next Patient"}
            </Button>
          )}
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
          value={currentActive ? "1" : "0"}
          icon={<UserCheck className="h-5 w-5" />}
          trend="up"
          changeLabel={currentActive ? "Session in progress" : "Station idle"}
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
      {currentActive ? (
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
                  #{currentActive.entry.tokenNumber}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {currentActive.entry.patientId?.name || "Active Patient"}
                    </h3>
                    <PriorityBadge priority={currentActive.entry.priority} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Hospital ID:{" "}
                    <strong className="text-slate-700">
                      {currentActive.entry.patientId?.hospitalId || "Registered"}
                    </strong>{" "}
                    • Priority Score: {currentActive.score}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button asChild className="bg-purple-600 hover:bg-purple-700 font-semibold text-xs cursor-pointer">
                  <Link href={`/doctor/consultation/${currentActive.entry._id}`}>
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
