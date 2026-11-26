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
  UserPlus,
  Shield,
  Filter,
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
import { useToast } from "@/components/ui/toast";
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

  const { toast } = useToast();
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

  // Enqueue Modal state
  const [isEnqueueModalOpen, setIsEnqueueModalOpen] = React.useState(false);
  const [isEnqueuing, setIsEnqueuing] = React.useState(false);
  const [enqPatientId, setEnqPatientId] = React.useState("");
  const [enqDeptId, setEnqDeptId] = React.useState("CARD");
  const [enqPriority, setEnqPriority] = React.useState<number>(2);
  const [enqType, setEnqType] = React.useState<"walkin" | "appointment">("walkin");
  const [enqReason, setEnqReason] = React.useState("");

  const { data: ptData } = useSWR<{ patients: Array<{ _id: string; name: string; hospitalId: string }> }>(
    "/api/patients",
    fetcher
  );
  const { data: deptData } = useSWR<{ departments: Array<{ _id: string; name: string; code: string }> }>(
    "/api/departments",
    fetcher
  );

  const registeredPatients = ptData?.patients || [];
  const departments = deptData?.departments || [];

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

  const handleEnqueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqPatientId) {
      toast({
        title: "Validation Error",
        description: "Please select a registered patient to enqueue.",
        variant: "warning",
      });
      return;
    }

    setIsEnqueuing(true);
    try {
      const res = await fetch("/api/queue/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: enqPatientId,
          departmentId: enqDeptId,
          priority: enqPriority,
          type: enqType,
          priorityReason: enqReason.trim() || undefined,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to enqueue patient");
      }

      toast({
        title: "Patient Enqueued",
        description: `Token #${resData.queueEntry.tokenNumber} generated with Priority P${enqPriority}!`,
        variant: "success",
      });

      setIsEnqueueModalOpen(false);
      setEnqReason("");
      await mutate();
    } catch (err: unknown) {
      toast({
        title: "Enqueue Failed",
        description: err instanceof Error ? err.message : "Error joining queue",
        variant: "error",
      });
    } finally {
      setIsEnqueuing(false);
    }
  };

  const handleUpdateEntry = async (id: string, updates: Record<string, unknown>, label: string) => {
    try {
      const res = await fetch(`/api/queue/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to update entry");
      }

      toast({
        title: "Triage Updated",
        description: `Entry ${label} updated in real time.`,
        variant: "success",
      });

      await mutate();
    } catch (err: unknown) {
      toast({
        title: "Update Failed",
        description: err instanceof Error ? err.message : "Error updating entry",
        variant: "error",
      });
    }
  };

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
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-1.5 cursor-pointer">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>

          {/* Enqueue Walk-in Patient Dialog */}
          <Dialog open={isEnqueueModalOpen} onOpenChange={setIsEnqueueModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 cursor-pointer">
                <ListOrdered className="h-4 w-4" />
                Enqueue Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <form onSubmit={handleEnqueue}>
                <DialogHeader>
                  <DialogTitle>Enqueue Walk-in / OPD Patient</DialogTitle>
                  <DialogDescription>
                    Assign an active queue token and clinical priority to a registered patient.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3.5 py-4">
                  <div className="space-y-1">
                    <Label htmlFor="enq-patient">Select Patient *</Label>
                    <select
                      id="enq-patient"
                      value={enqPatientId}
                      onChange={(e) => setEnqPatientId(e.target.value)}
                      required
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                    >
                      <option value="">-- Choose Registered Patient --</option>
                      {registeredPatients.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({p.hospitalId})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="enq-dept">Department *</Label>
                      <select
                        id="enq-dept"
                        value={enqDeptId}
                        onChange={(e) => setEnqDeptId(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                      >
                        {departments.length > 0 ? (
                          departments.map((d) => (
                            <option key={d._id} value={d._id}>
                              {d.name} ({d.code})
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="CARD">Cardiology (CARD)</option>
                            <option value="NEUR">Neurology (NEUR)</option>
                            <option value="ORTH">Orthopedics (ORTH)</option>
                            <option value="GENM">General Medicine (GENM)</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="enq-priority">Triage Priority</Label>
                      <select
                        id="enq-priority"
                        value={enqPriority}
                        onChange={(e) => setEnqPriority(Number(e.target.value) as any)}
                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                      >
                        <option value={0}>P0 - STAT Emergency</option>
                        <option value={1}>P1 - Urgent</option>
                        <option value={2}>P2 - Priority Routine</option>
                        <option value={3}>P3 - Standard Walk-in</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="enq-type">Visit Type</Label>
                    <select
                      id="enq-type"
                      value={enqType}
                      onChange={(e) => setEnqType(e.target.value as any)}
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                    >
                      <option value="walkin">Walk-in OPD</option>
                      <option value="appointment">Scheduled Appointment</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="enq-reason">Chief Complaint / Triage Note</Label>
                    <Input
                      id="enq-reason"
                      placeholder="e.g. Severe chest pain, shortness of breath"
                      value={enqReason}
                      onChange={(e) => setEnqReason(e.target.value)}
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsEnqueueModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isEnqueuing} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    {isEnqueuing ? "Enqueuing..." : "Generate Token & Enqueue"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isPatientModalOpen} onOpenChange={setIsPatientModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 cursor-pointer">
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
                    <Label htmlFor="pt-name">Full Name *</Label>
                    <Input
                      id="pt-name"
                      placeholder="e.g. Ramesh Chandra"
                      value={ptName}
                      onChange={(e) => setPtName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-phone">Phone Number *</Label>
                      <Input
                        id="pt-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={ptPhone}
                        onChange={(e) => setPtPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-email">Email Address</Label>
                      <Input
                        id="pt-email"
                        type="email"
                        placeholder="optional@test.com"
                        value={ptEmail}
                        onChange={(e) => setPtEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-dob">Date of Birth</Label>
                      <Input
                        id="pt-dob"
                        type="date"
                        value={ptDob}
                        onChange={(e) => setPtDob(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-gender">Gender</Label>
                      <select
                        id="pt-gender"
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
                    <Label htmlFor="pt-address">Residential Address</Label>
                    <Input
                      id="pt-address"
                      placeholder="e.g. 14 MG Road, Bengaluru"
                      value={ptAddress}
                      onChange={(e) => setPtAddress(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pt-emg">Emergency Contact</Label>
                      <Input
                        id="pt-emg"
                        placeholder="Relative / Phone"
                        value={ptEmergency}
                        onChange={(e) => setPtEmergency(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pt-abha">ABHA Health ID</Label>
                      <Input
                        id="pt-abha"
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
                    <th className="py-3 px-4 text-right">Dispatch Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map((row) => (
                    <tr key={row.entry._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-500">
                        {row.position > 0 ? `#${row.position}` : "Active"}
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
                      <td className="py-3 px-4 text-right">
                        {row.entry.status === "waiting" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            {row.entry.priority > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 text-[10px] px-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 cursor-pointer"
                                onClick={() =>
                                  handleUpdateEntry(
                                    row.entry._id,
                                    { priority: 0 },
                                    `Token #${row.entry.tokenNumber} elevated to Emergency P0`
                                  )
                                }
                              >
                                Elevate STAT
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 text-[10px] px-2 text-slate-400 hover:text-red-600 cursor-pointer"
                              onClick={() =>
                                handleUpdateEntry(
                                  row.entry._id,
                                  { status: "no_show" },
                                  `Token #${row.entry.tokenNumber} marked as No-Show`
                                )
                              }
                            >
                              No-Show
                            </Button>
                          </div>
                        ) : row.entry.status === "called" || row.entry.status === "in_consult" ? (
                          <span className="text-[11px] text-purple-700 font-semibold">
                            In Chamber
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Discharged</span>
                        )}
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
