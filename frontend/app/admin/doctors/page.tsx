"use client";

import * as React from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  UserCheck,
  Search,
  Plus,
  Stethoscope,
  Building,
  Phone,
  Clock,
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
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface DoctorDoc {
  _id: string;
  userId?: { name: string; email: string; phone?: string };
  departmentId?: { name: string; code: string; avgConsultationMin: number };
  specialization: string;
  registrationNo: string;
  avgConsultationMin: number;
  status: "available" | "busy" | "offline";
}

interface DoctorsResponse {
  doctors: DoctorDoc[];
}

export default function AdminDoctorsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  const { data, mutate, isLoading } = useSWR<DoctorsResponse>(
    "/api/doctors",
    fetcher,
    { refreshInterval: 5000 }
  );
  const doctors = data?.doctors || [];

  const [pendingOffline, setPendingOffline] = React.useState<{ id: string; name: string } | null>(null);

  // New Doctor creation modal state
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [docName, setDocName] = React.useState("");
  const [docEmail, setDocEmail] = React.useState("");
  const [docPhone, setDocPhone] = React.useState("");
  const [docPassword, setDocPassword] = React.useState("Doctor@123");
  const [docDeptId, setDocDeptId] = React.useState("CARD");
  const [docSpec, setDocSpec] = React.useState("");
  const [docRegNo, setDocRegNo] = React.useState("");
  const [docAvgMin, setDocAvgMin] = React.useState(12);

  const { data: deptData } = useSWR<{
    departments: Array<{ _id: string; name: string; code: string; avgConsultationMin: number }>;
  }>("/api/departments", fetcher);
  const departments = deptData?.departments || [];

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName.trim(),
          email: docEmail.trim().toLowerCase(),
          phone: docPhone.trim(),
          password: docPassword || "Doctor@123",
          departmentId: docDeptId,
          specialization: docSpec.trim(),
          registrationNo: docRegNo.trim(),
          avgConsultationMin: Number(docAvgMin) || 12,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to create doctor");
      }

      toast({
        title: "Physician Enrolled",
        description: `Dr. ${docName} successfully stored in MongoDB database.`,
        variant: "success",
      });

      setIsCreateOpen(false);
      setDocName("");
      setDocEmail("");
      setDocPhone("");
      setDocSpec("");
      setDocRegNo("");
      await mutate();
    } catch (err: unknown) {
      toast({
        title: "Enrollment Failed",
        description: err instanceof Error ? err.message : "Error creating doctor",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmToggleStatus = (doctorId: string, doctorName: string, newStatus: "available" | "busy" | "offline") => {
    if (newStatus === "offline") {
      setPendingOffline({ id: doctorId, name: doctorName });
    } else {
      executeToggleStatus(doctorId, newStatus);
    }
  };

  const executeToggleStatus = async (doctorId: string, newStatus: "available" | "busy" | "offline") => {
    try {
      const res = await fetch("/api/doctors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          status: newStatus,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to update doctor status");
      }

      toast({
        title: "Doctor Status Updated",
        description: `Physician state transitioned to '${newStatus}'.`,
        variant: "success",
      });

      setPendingOffline(null);
      await mutate();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating status";
      toast({
        title: "Update Failed",
        description: msg,
        variant: "error",
      });
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    const nameMatch = (doc.userId?.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const specMatch = doc.specialization
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const deptMatch = (doc.departmentId?.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const regMatch = doc.registrationNo
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesSearch = nameMatch || specMatch || deptMatch || regMatch;
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Physicians & Clinical Staff Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage provider assignments, active workstation availability, and consultation throughput.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 cursor-pointer">
                <Plus className="h-4 w-4" />
                Add Physician
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <form onSubmit={handleCreateDoctor}>
                <DialogHeader>
                  <DialogTitle>Enroll New Physician</DialogTitle>
                  <DialogDescription>
                    Add a new doctor to the clinical roster and assign them to an active OPD department.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3.5 py-4">
                  <div className="space-y-1">
                    <Label htmlFor="doc-name">Full Name *</Label>
                    <Input
                      id="doc-name"
                      placeholder="Dr. Sunita Rao"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="doc-email">Email Address *</Label>
                      <Input
                        id="doc-email"
                        type="email"
                        placeholder="s.rao@hospital.test"
                        value={docEmail}
                        onChange={(e) => setDocEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="doc-phone">Phone Number *</Label>
                      <Input
                        id="doc-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={docPhone}
                        onChange={(e) => setDocPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="doc-dept">Clinical Department *</Label>
                    <select
                      id="doc-dept"
                      value={docDeptId}
                      onChange={(e) => setDocDeptId(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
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

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="doc-spec">Specialization *</Label>
                      <Input
                        id="doc-spec"
                        placeholder="e.g. Echocardiography"
                        value={docSpec}
                        onChange={(e) => setDocSpec(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="doc-reg">MCI Reg. Number *</Label>
                      <Input
                        id="doc-reg"
                        placeholder="MCI-2025-1102"
                        value={docRegNo}
                        onChange={(e) => setDocRegNo(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="doc-pass">Password</Label>
                      <Input
                        id="doc-pass"
                        type="password"
                        placeholder="Doctor@123"
                        value={docPassword}
                        onChange={(e) => setDocPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="doc-avg">Avg Consult (min)</Label>
                      <Input
                        id="doc-avg"
                        type="number"
                        min={5}
                        max={120}
                        value={docAvgMin}
                        onChange={(e) => setDocAvgMin(Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <DialogFooter className="gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {isSubmitting ? "Enrolling..." : "Enroll Doctor"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search physician, department, reg no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
          {["all", "available", "busy", "offline"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className={cn(
                "rounded-full text-xs capitalize cursor-pointer",
                statusFilter === status
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 border-slate-200"
              )}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 && !isLoading ? (
        <Card className="p-12 text-center border-dashed border-slate-300">
          <Stethoscope className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-slate-800 text-base">No Physicians Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            No doctors matched your search criteria.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDoctors.map((doc) => (
            <Card
              key={doc._id}
              className="border-slate-200 bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">
                      {(doc.userId?.name || "DR")
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">
                        {doc.userId?.name || "Dr. Medical Specialist"}
                      </h3>
                      <p className="text-xs text-blue-600 font-medium">{doc.specialization}</p>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs capitalize font-semibold",
                      doc.status === "available" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                      doc.status === "busy" && "bg-amber-50 text-amber-700 border-amber-200",
                      doc.status === "offline" && "bg-slate-100 text-slate-600 border-slate-200"
                    )}
                  >
                    {doc.status}
                  </Badge>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Building className="h-3.5 w-3.5 text-slate-400" />
                      Department:
                    </span>
                    <strong className="text-slate-800">
                      {doc.departmentId?.name || "General OPD"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Avg Consultation:
                    </span>
                    <strong className="text-slate-800">
                      {doc.avgConsultationMin || 12} mins
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Registration No:</span>
                    <strong className="text-slate-800 font-mono text-[11px]">
                      {doc.registrationNo}
                    </strong>
                  </div>
                </div>
              </CardContent>

              <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 font-medium">Quick Status:</span>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant={doc.status === "available" ? "default" : "outline"}
                    className={cn(
                      "h-7 text-[11px] px-2",
                      doc.status === "available" && "bg-emerald-600 hover:bg-emerald-700 text-white"
                    )}
                    onClick={() => confirmToggleStatus(doc._id, doc.userId?.name || "Doctor", "available")}
                  >
                    Available
                  </Button>
                  <Button
                    size="sm"
                    variant={doc.status === "busy" ? "default" : "outline"}
                    className={cn(
                      "h-7 text-[11px] px-2",
                      doc.status === "busy" && "bg-amber-600 hover:bg-amber-700 text-white"
                    )}
                    onClick={() => confirmToggleStatus(doc._id, doc.userId?.name || "Doctor", "busy")}
                  >
                    Busy
                  </Button>
                  <Button
                    size="sm"
                    variant={doc.status === "offline" ? "default" : "outline"}
                    className="h-7 text-[11px] px-2 text-red-600 hover:text-red-700"
                    onClick={() => confirmToggleStatus(doc._id, doc.userId?.name || "Doctor", "offline")}
                  >
                    Offline
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Destructive Action Confirmation Dialog */}
      <Dialog open={pendingOffline !== null} onOpenChange={(open) => !open && setPendingOffline(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Take Physician Offline?</DialogTitle>
            <DialogDescription>
              Are you sure you want to transition <strong className="text-slate-900">{pendingOffline?.name}</strong> to Offline status?
              They will be unassigned from live consultation dispatcher and waiting patients will be redirected to other available providers.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setPendingOffline(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (pendingOffline) {
                  executeToggleStatus(pendingOffline.id, "offline");
                }
              }}
            >
              Confirm Offline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
