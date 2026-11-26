"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Stethoscope,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  User,
  Heart,
  FileText,
  Clock,
  ArrowLeft,
  Pill,
  ExternalLink,
} from "lucide-react";

interface PrescriptionRow {
  id: string;
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
  notes: string;
}

interface TestOrder {
  id: string;
  name: string;
  urgency: "Routine" | "Urgent" | "STAT";
}

interface QueueEntryDetailResponse {
  queueEntry: {
    _id: string;
    tokenNumber: number;
    tokenDate: string;
    priority: number;
    status: string;
    type: string;
    priorityReason?: string;
    departmentId?: { _id: string; name: string; code: string };
    doctorId?: { _id: string; specialization: string };
  };
  patient: {
    _id: string;
    name: string;
    hospitalId: string;
    dob?: string;
    gender?: string;
    phone?: string;
    address?: string;
    emergencyContact?: string;
    abhaRef?: string;
  };
  history?: Array<{
    _id: string;
    diagnosis: string;
    complaint: string;
    startedAt: string;
    observations?: string;
    prescription?: Array<{ drug: string; dose: string; frequency: string; duration: string }>;
  }>;
  reports?: Array<{
    _id: string;
    title: string;
    type: string;
    fileUrl: string;
    uploadedAt: string;
  }>;
}

export default function DoctorConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const visitId = (params?.visitId as string) || "";
  const { toast } = useToast();

  const { data: detailData, mutate: mutateDetail, isLoading } = useSWR<QueueEntryDetailResponse>(
    visitId ? `/api/queue/${visitId}` : null,
    fetcher
  );

  const queueEntry = detailData?.queueEntry;
  const patient = detailData?.patient;
  const history = detailData?.history || [];
  const reports = detailData?.reports || [];

  // Automatically transition status from "called" to "in_consult" in real time
  React.useEffect(() => {
    if (queueEntry && queueEntry.status === "called") {
      fetch(`/api/queue/${visitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_consult" }),
      })
        .then(() => mutateDetail())
        .catch(() => {});
    }
  }, [queueEntry?.status, visitId, mutateDetail]);

  const [complaint, setComplaint] = React.useState(
    "Chest tightness upon exertion, radiating to left arm. Shortness of breath while climbing stairs."
  );
  const [observations, setObservations] = React.useState(
    "BP: 138/88 mmHg, Pulse: 80 bpm regular. Heart sounds S1/S2 heard normal, no murmurs. Respiratory system clear."
  );
  const [assessment, setAssessment] = React.useState(
    "Exertional angina with Stage 1 essential hypertension. ECG shows regular sinus rhythm without acute ST deviation."
  );
  const [diagnosis, setDiagnosis] = React.useState(
    "Angina Pectoris with Essential Hypertension (ICD-10 I20.9)"
  );

  // Pre-fill chief complaint if patient has priorityReason
  React.useEffect(() => {
    if (queueEntry?.priorityReason) {
      setComplaint(queueEntry.priorityReason);
    }
  }, [queueEntry?.priorityReason]);

  const [prescriptions, setPrescriptions] = React.useState<PrescriptionRow[]>([
    {
      id: "rx-1",
      drug: "Aspirin (Disprin)",
      dose: "75mg",
      frequency: "1-0-0 (Morning)",
      duration: "30 days",
      notes: "Post breakfast",
    },
    {
      id: "rx-2",
      drug: "Atorvastatin",
      dose: "20mg",
      frequency: "0-0-1 (Night)",
      duration: "30 days",
      notes: "At bedtime",
    },
    {
      id: "rx-3",
      drug: "Telmisartan",
      dose: "40mg",
      frequency: "1-0-0 (Morning)",
      duration: "30 days",
      notes: "Monitor BP weekly",
    },
  ]);

  const [tests, setTests] = React.useState<TestOrder[]>([
    { id: "t-1", name: "2D Echocardiography (Echo)", urgency: "Urgent" },
    { id: "t-2", name: "Lipid Profile (Fasting 12h)", urgency: "Routine" },
  ]);

  const [newTestName, setNewTestName] = React.useState("");
  const [newTestUrgency, setNewTestUrgency] = React.useState<"Routine" | "Urgent" | "STAT">("Routine");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  const addPrescriptionRow = () => {
    setPrescriptions((prev) => [
      ...prev,
      {
        id: `rx-${Date.now()}`,
        drug: "",
        dose: "1 tab",
        frequency: "1-0-1",
        duration: "7 days",
        notes: "After food",
      },
    ]);
  };

  const removePrescriptionRow = (id: string) => {
    setPrescriptions((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePrescriptionRow = (
    id: string,
    field: keyof PrescriptionRow,
    value: string
  ) => {
    setPrescriptions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const addTest = () => {
    if (!newTestName.trim()) return;
    setTests((prev) => [
      ...prev,
      { id: `t-${Date.now()}`, name: newTestName, urgency: newTestUrgency },
    ]);
    setNewTestName("");
  };

  const removeTest = (id: string) => {
    setTests((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCompleteConsultation = async () => {
    if (!diagnosis.trim()) {
      toast({
        title: "Validation Error",
        description: "Clinical diagnosis is required before finalizing consultation.",
        variant: "warning",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/queue/${visitId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaint,
          observations,
          assessment,
          diagnosis,
          prescription: prescriptions.filter((p) => p.drug.trim() !== ""),
          requestedTests: tests.map((t) => ({ name: t.name, urgency: t.urgency })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to finalize consultation");
      }

      toast({
        title: "Consultation Completed",
        description: `Encounter finalized for ${patient?.name || "Patient"}. Visit record and prescription generated.`,
        variant: "success",
      });

      router.push("/doctor/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error completing consultation";
      toast({
        title: "Completion Failed",
        description: msg,
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/doctor/dashboard")}
            className="text-slate-600 gap-1 pl-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Clinical Encounter — Token #{queueEntry?.tokenNumber ?? "..."}
              </h1>
              <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                {queueEntry?.status === "in_consult" ? "In Consultation" : "Active Session"}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Patient: <strong className="text-slate-800">{patient?.name || "Loading..."}</strong> •
              Dept: <strong className="text-slate-700">{queueEntry?.departmentId?.name || "OPD Clinic"}</strong> •
              Visit Ref: <strong className="font-mono text-slate-700">{visitId}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/doctor/dashboard")}
          >
            Save Draft
          </Button>
          <Button
            size="sm"
            disabled={isSubmitting}
            onClick={() => {
              if (!diagnosis.trim()) {
                toast({
                  title: "Validation Error",
                  description: "Clinical diagnosis is required before finalizing consultation.",
                  variant: "warning",
                });
                return;
              }
              setIsConfirmOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Complete & Discharge
          </Button>
        </div>
      </div>

      {/* Two-Column Grid: Form on Left, Context Panel on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Clinical Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-blue-600" />
                Clinical Notes & Examination
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {/* Chief Complaint */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Chief Complaint & History of Present Illness
                </Label>
                <Textarea
                  rows={3}
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  placeholder="Record patient complaints, onset, duration..."
                  className="text-sm"
                />
              </div>

              {/* Observations */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Physical Examination & Recorded Vitals
                </Label>
                <Textarea
                  rows={3}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="BP, Heart rate, Auscultation, General condition..."
                  className="text-sm"
                />
              </div>

              {/* Assessment */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Clinical Assessment & Reasoning
                </Label>
                <Textarea
                  rows={2}
                  value={assessment}
                  onChange={(e) => setAssessment(e.target.value)}
                  placeholder="Differential diagnoses, clinical impression..."
                  className="text-sm"
                />
              </div>

              {/* Diagnosis */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Final Clinical Diagnosis (ICD-10)
                </Label>
                <Input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Essential Hypertension"
                  className="text-sm font-semibold text-slate-900"
                />
              </div>
            </CardContent>
          </Card>

          {/* Dynamic Prescription Rows */}
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Pill className="h-4 w-4 text-blue-600" />
                Prescription (Rx)
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={addPrescriptionRow}
                className="h-8 gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Medication
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="space-y-2">
                {prescriptions.map((row, idx) => (
                  <div
                    key={row.id}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <div className="sm:col-span-3">
                      <Label className="text-[10px] text-slate-500 sm:hidden">Drug</Label>
                      <Input
                        placeholder="Drug name"
                        value={row.drug}
                        onChange={(e) => updatePrescriptionRow(row.id, "drug", e.target.value)}
                        className="h-8 text-xs font-semibold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[10px] text-slate-500 sm:hidden">Dose</Label>
                      <Input
                        placeholder="e.g. 500mg"
                        value={row.dose}
                        onChange={(e) => updatePrescriptionRow(row.id, "dose", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[10px] text-slate-500 sm:hidden">Frequency</Label>
                      <Input
                        placeholder="1-0-1"
                        value={row.frequency}
                        onChange={(e) => updatePrescriptionRow(row.id, "frequency", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[10px] text-slate-500 sm:hidden">Duration</Label>
                      <Input
                        placeholder="5 days"
                        value={row.duration}
                        onChange={(e) => updatePrescriptionRow(row.id, "duration", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[10px] text-slate-500 sm:hidden">Notes</Label>
                      <Input
                        placeholder="After food"
                        value={row.notes}
                        onChange={(e) => updatePrescriptionRow(row.id, "notes", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePrescriptionRow(row.id)}
                        className="h-8 w-8 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Diagnostic Test Orders */}
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                Order Laboratory & Imaging Tests
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="Test name (e.g. Troponin-I, Coronary Angiogram)"
                  value={newTestName}
                  onChange={(e) => setNewTestName(e.target.value)}
                  className="h-9 text-xs flex-1"
                />
                <select
                  value={newTestUrgency}
                  onChange={(e) => setNewTestUrgency(e.target.value as "Routine" | "Urgent" | "STAT")}
                  aria-label="Test Urgency"
                  className="h-9 px-3 border border-slate-200 rounded-md text-xs bg-white"
                >
                  <option value="Routine">Routine</option>
                  <option value="Urgent">Urgent</option>
                  <option value="STAT">STAT (Emergency)</option>
                </select>
                <Button size="sm" onClick={addTest} className="h-9 gap-1 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Add Test
                </Button>
              </div>

              <div className="space-y-2">
                {tests.map((test) => (
                  <div
                    key={test.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-900">{test.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={
                          test.urgency === "STAT"
                            ? "bg-red-50 text-red-700 border-red-200 font-bold"
                            : test.urgency === "Urgent"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }
                      >
                        {test.urgency}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTest(test.id)}
                        className="h-6 w-6 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Sticky Context Panel */}
        <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-20">
          {/* Patient Card */}
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center justify-between">
                <span>Patient Chart</span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {patient?.hospitalId || "HSP-REG"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <p className="font-bold text-base text-slate-900">{patient?.name || "Patient"}</p>
                <p className="text-slate-500 capitalize">
                  {patient?.gender || "N/A"}{patient?.dob ? `, DOB: ${patient.dob}` : ""} • Ph: {patient?.phone || "N/A"}
                </p>
              </div>

              {patient?.emergencyContact && (
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-slate-600 text-[11px]">
                  <span className="font-semibold text-slate-700">Emergency Contact:</span> {patient.emergencyContact}
                </div>
              )}

              {/* Allergy / Priority Warning */}
              {queueEntry?.priority === 0 || queueEntry?.priority === 1 ? (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>TRIAGE URGENCY (P{queueEntry.priority})</span>
                  </div>
                  <p className="text-[11px] leading-snug">
                    {queueEntry.priorityReason || "High acuity outpatient encounter requiring expedited evaluation."}
                  </p>
                </div>
              ) : (
                <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200 text-amber-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-xs">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>Clinical Caution</span>
                  </div>
                  <p className="text-[11px] leading-snug">
                    Check documented allergies and verify drug interactions prior to prescription.
                  </p>
                </div>
              )}

              {/* Past Diagnoses / Medical History */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Past Visits & History ({history.length})
                </span>
                {history.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">No prior hospital visits recorded.</p>
                ) : (
                  <div className="space-y-1.5">
                    {history.slice(0, 3).map((h) => (
                      <div key={h._id} className="p-2 rounded bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-slate-800 block text-[11px]">{h.diagnosis}</span>
                        <span className="text-slate-500 text-[10px]">
                          {new Date(h.startedAt).toLocaleDateString()} • "{h.complaint}"
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Diagnostic Reports */}
              {reports.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    Diagnostic Reports ({reports.length})
                  </span>
                  <div className="space-y-1">
                    {reports.slice(0, 2).map((r) => (
                      <a
                        key={r._id}
                        href={r.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded bg-blue-50/50 hover:bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-between text-[11px]"
                      >
                        <span className="truncate">{r.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 ml-1" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog before Final Discharge */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Finalize Encounter & Discharge Patient?
            </DialogTitle>
            <DialogDescription className="space-y-2 pt-2">
              <p>
                You are about to complete the clinical consultation for{" "}
                <strong className="text-slate-900">Ravi Kumar</strong>.
              </p>
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200 text-xs text-slate-700 space-y-1">
                <p>
                  <strong>Diagnosis:</strong> {diagnosis}
                </p>
                <p>
                  <strong>Prescriptions:</strong>{" "}
                  {prescriptions.filter((p) => p.drug.trim()).length} medications prescribed
                </p>
                <p>
                  <strong>Diagnostic Orders:</strong> {tests.length} tests requested
                </p>
              </div>
              <p className="text-xs text-slate-500">
                This will record the visit in the patient electronic history, mark token as Done, and return your station status to Available.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              disabled={isSubmitting}
              onClick={() => {
                setIsConfirmOpen(false);
                handleCompleteConsultation();
              }}
            >
              {isSubmitting ? "Finalizing..." : "Confirm & Discharge"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
