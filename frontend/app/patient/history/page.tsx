"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  FileText,
  Pill,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Activity,
  Heart,
  User,
  Shield,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PrescriptionItem {
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
  notes: string;
}

interface VisitRecord {
  id: string;
  month: string;
  date: string;
  department: string;
  doctor: string;
  tokenNumber: string;
  complaint: string;
  observations: string;
  assessment: string;
  diagnosis: string;
  prescriptions: PrescriptionItem[];
  requestedTests: string[];
  vitals: { bp: string; pulse: string; temp: string; weight: string };
}

const mockVisits: VisitRecord[] = [
  {
    id: "v-1",
    month: "January 2025",
    date: "12 Jan 2025 • 10:45 AM",
    department: "Cardiology",
    doctor: "Dr. Priya Sharma",
    tokenNumber: "C-018",
    complaint: "Complains of mild chest tightness upon climbing stairs and evening headaches for 2 weeks.",
    observations: "Heart sounds S1/S2 heard normal, no murmurs. Mild ankle puffiness, bilateral.",
    assessment: "Stage 1 Essential Hypertension with mild compensatory tachycardia.",
    diagnosis: "Stage 1 Essential Hypertension (ICD-10 I10)",
    prescriptions: [
      {
        drug: "Amlodipine",
        dose: "5mg",
        frequency: "1-0-0 (Morning)",
        duration: "30 days",
        notes: "Take after breakfast",
      },
      {
        drug: "Metoprolol Succinate",
        dose: "25mg",
        frequency: "0-0-1 (Night)",
        duration: "30 days",
        notes: "Monitor morning pulse",
      },
    ],
    requestedTests: ["Lipid Profile Fasting", "12-Lead Electrocardiogram (ECG)", "Serum Creatinine"],
    vitals: { bp: "142/90 mmHg", pulse: "88 bpm", temp: "98.4 °F", weight: "74 kg" },
  },
  {
    id: "v-2",
    month: "November 2024",
    date: "04 Nov 2024 • 03:15 PM",
    department: "General Medicine",
    doctor: "Dr. Rajesh Kumar",
    tokenNumber: "GEN-054",
    complaint: "Fever, sore throat, productive cough with yellowish phlegm for 3 days.",
    observations: "Pharyngeal erythema with inflamed tonsils. Bilateral vesicular breath sounds with occasional rhonchi.",
    assessment: "Acute bacterial upper respiratory tract infection.",
    diagnosis: "Acute Bronchitis & Pharyngitis",
    prescriptions: [
      {
        drug: "Amoxicillin + Clavulanate",
        dose: "625mg",
        frequency: "1-0-1 (Twice daily)",
        duration: "5 days",
        notes: "Complete full antibiotic course",
      },
      {
        drug: "Paracetamol",
        dose: "650mg",
        frequency: "SOS (As needed)",
        duration: "3 days",
        notes: "Maximum 3 tablets/day for fever",
      },
    ],
    requestedTests: ["Complete Blood Count (CBC)"],
    vitals: { bp: "124/80 mmHg", pulse: "92 bpm", temp: "100.8 °F", weight: "75 kg" },
  },
  {
    id: "v-3",
    month: "August 2024",
    date: "21 Aug 2024 • 11:20 AM",
    department: "Orthopedics",
    doctor: "Dr. Vikram Singh",
    tokenNumber: "ORTHO-022",
    complaint: "Right knee pain after jogging, accompanied by morning stiffness.",
    observations: "Mild joint effusion, no ligamentous laxity. McMurray test negative.",
    assessment: "Patellofemoral strain / early degenerative changes.",
    diagnosis: "Right Knee Patellofemoral Syndrome",
    prescriptions: [
      {
        drug: "Aceclofenac + Paracetamol",
        dose: "100mg/325mg",
        frequency: "1-0-1",
        duration: "5 days",
        notes: "Post meal with antacid",
      },
      {
        drug: "Calcium Carbonate + Vit D3",
        dose: "500mg",
        frequency: "0-1-0",
        duration: "30 days",
        notes: "Daily after lunch",
      },
    ],
    requestedTests: ["X-Ray Right Knee AP/Lateral"],
    vitals: { bp: "120/78 mmHg", pulse: "76 bpm", temp: "98.2 °F", weight: "76 kg" },
  },
];

export default function PatientHistoryPage() {
  const [expandedVisits, setExpandedVisits] = React.useState<Record<string, boolean>>({
    "v-1": true,
  });

  const toggleVisit = (id: string) => {
    setExpandedVisits((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Visit History & Electronic Health Records
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Chronological records for <strong className="text-slate-800">Ravi Kumar</strong> (HSP-2025-000123)
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 self-start sm:self-auto">
          <Download className="h-4 w-4" />
          Export All Records (PDF)
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Timeline Column */}
        <div className="lg:col-span-3 space-y-6">
          <div className="relative border-l-2 border-blue-200 ml-4 sm:ml-6 space-y-8 pl-6 sm:pl-8">
            {mockVisits.map((visit) => {
              const isExpanded = expandedVisits[visit.id];

              return (
                <div key={visit.id} className="relative group">
                  {/* Timeline bullet */}
                  <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 h-4 w-4 rounded-full bg-blue-600 border-4 border-white shadow-xs group-hover:scale-110 transition-transform" />

                  {/* Visit Card */}
                  <Card className="border-slate-200 bg-white shadow-sm overflow-hidden transition-all hover:shadow-md">
                    <div
                      onClick={() => toggleVisit(visit.id)}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors border-b border-slate-100"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {visit.department} OPD
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs font-semibold text-blue-600">
                            {visit.doctor}
                          </span>
                          <Badge variant="outline" className="text-[10px] ml-1 bg-white">
                            Token #{visit.tokenNumber}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500">{visit.date}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                          Completed
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <CardContent className="p-5 space-y-4">
                      {/* Diagnosis & Summary */}
                      <div>
                        <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
                          Primary Diagnosis
                        </span>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">
                          {visit.diagnosis}
                        </p>
                      </div>

                      {/* Complaint */}
                      <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-800">Chief Complaint: </span>
                        {visit.complaint}
                      </div>

                      {isExpanded && (
                        <div className="space-y-4 pt-2 border-t border-slate-100 animate-in fade-in duration-200">
                          {/* Vitals summary */}
                          <div>
                            <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider block mb-2">
                              Recorded Vitals
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-center">
                                <span className="text-slate-500 block text-[10px]">Blood Pressure</span>
                                <span className="font-bold text-slate-900 tabular-nums">{visit.vitals.bp}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-center">
                                <span className="text-slate-500 block text-[10px]">Heart Rate</span>
                                <span className="font-bold text-slate-900 tabular-nums">{visit.vitals.pulse}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-center">
                                <span className="text-slate-500 block text-[10px]">Body Temp</span>
                                <span className="font-bold text-slate-900 tabular-nums">{visit.vitals.temp}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-center">
                                <span className="text-slate-500 block text-[10px]">Weight</span>
                                <span className="font-bold text-slate-900 tabular-nums">{visit.vitals.weight}</span>
                              </div>
                            </div>
                          </div>

                          {/* Prescribed Medications */}
                          <div>
                            <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 mb-2">
                              <Pill className="h-3.5 w-3.5 text-blue-600" />
                              Prescribed Medications
                            </span>
                            <div className="overflow-x-auto border border-slate-200 rounded-lg">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                                  <tr>
                                    <th className="p-2.5">Medication</th>
                                    <th className="p-2.5">Dosage</th>
                                    <th className="p-2.5">Frequency</th>
                                    <th className="p-2.5">Duration</th>
                                    <th className="p-2.5">Instructions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {visit.prescriptions.map((rx, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50">
                                      <td className="p-2.5 font-bold text-slate-900">{rx.drug}</td>
                                      <td className="p-2.5">{rx.dose}</td>
                                      <td className="p-2.5 text-blue-700 font-medium">{rx.frequency}</td>
                                      <td className="p-2.5">{rx.duration}</td>
                                      <td className="p-2.5 text-slate-500">{rx.notes}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Requested Tests */}
                          {visit.requestedTests.length > 0 && (
                            <div>
                              <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider block mb-2">
                                Ordered Diagnostic Tests
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {visit.requestedTests.map((test, idx) => (
                                  <Badge key={idx} variant="outline" className="bg-blue-50/60 text-blue-700 border-blue-200 py-1">
                                    <FileText className="mr-1 h-3 w-3" />
                                    {test}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        {/* Health Summary Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                Patient Bio & Vitals
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Full Name</span>
                <span className="font-semibold text-slate-900">Ravi Kumar</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Hospital ID</span>
                <span className="font-mono font-semibold text-blue-600">HSP-2025-000123</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Age / Gender</span>
                <span className="font-semibold text-slate-900">30 Yrs / Male</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Blood Group</span>
                <span className="font-bold text-red-600">O Positive</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">ABHA Reference</span>
                <span className="font-mono text-slate-700">91-8273-1928-11</span>
              </div>
            </CardContent>
          </Card>

          {/* Allergies & Conditions */}
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                Alerts & Conditions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block mb-1">Known Allergies:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px]">
                    Penicillin (Mild Rash)
                  </Badge>
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px]">
                    Dust Mites
                  </Badge>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block mb-1">Chronic Diagnoses:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
                    Essential HTN (Stage 1)
                  </Badge>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block mb-1">Emergency Contact:</span>
                <p className="font-semibold text-slate-800">Sunita Kumar (Spouse)</p>
                <p className="text-slate-500">+91 98765 11223</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
