"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function DoctorConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const visitId = params?.visitId as string || "V-2025-0099";

  const [complaint, setComplaint] = React.useState(
    "Recurrent chest tightness upon exertion for 10 days, radiating to left arm. Mild shortness of breath while climbing stairs."
  );
  const [observations, setObservations] = React.useState(
    "BP: 142/90 mmHg, Pulse: 84 bpm regular. Heart sounds S1/S2 heard normal, no murmurs. Respiratory system clear."
  );
  const [assessment, setAssessment] = React.useState(
    "Mild exertional angina with underlying Stage 1 essential hypertension. ECG reveals normal sinus rhythm without acute ischemic changes."
  );
  const [diagnosis, setDiagnosis] = React.useState(
    "Stable Angina Pectoris (Class II) with Essential Hypertension (ICD-10 I20.9)"
  );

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

  const { toast } = useToast();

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
        description: "Clinical consultation, prescriptions, and orders recorded successfully.",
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
            className="text-slate-600 gap-1 pl-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Clinical Encounter — Token C-042
              </h1>
              <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                In Progress
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Patient: <strong className="text-slate-800">Ravi Kumar</strong> • Visit Reference:{" "}
              <strong className="font-mono text-slate-700">{visitId}</strong>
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
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5"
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
                  HSP-2025-000123
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <p className="font-bold text-base text-slate-900">Ravi Kumar</p>
                <p className="text-slate-500">Male, 30 Yrs • Blood: O+</p>
              </div>

              {/* Allergy Warning */}
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>ALLERGY WARNING</span>
                </div>
                <p className="text-[11px] leading-snug">
                  Documented severe allergy to <strong>Penicillin & Beta-lactams</strong>. Avoid Amoxicillin.
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Active Conditions
                </span>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px] bg-slate-50">
                    Essential HTN (Stage 1)
                  </Badge>
                  <Badge variant="outline" className="text-[10px] bg-slate-50">
                    Mild Dyslipidemia
                  </Badge>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Current Medications
                </span>
                <p className="text-slate-700 font-medium">• Telmisartan 40mg (1-0-0)</p>
                <p className="text-slate-700 font-medium">• Atorvastatin 10mg (0-0-1)</p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Last Vitals (12 Jan)
                </span>
                <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                    <span className="text-slate-400 block text-[9px]">BP</span>
                    <span className="font-bold text-slate-800">142/90</span>
                  </div>
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                    <span className="text-slate-400 block text-[9px]">Pulse</span>
                    <span className="font-bold text-slate-800">88 bpm</span>
                  </div>
                </div>
              </div>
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
