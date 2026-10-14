"use client";

import * as React from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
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
  notes?: string;
}

interface TestItem {
  name: string;
  urgency: string;
}

interface VisitRecord {
  _id: string;
  month?: string;
  startedAt: string;
  departmentId?: { name: string; code: string };
  doctorId?: { specialization: string; registrationNo: string };
  complaint: string;
  observations?: string;
  assessment?: string;
  diagnosis: string;
  prescription?: PrescriptionItem[];
  requestedTests?: TestItem[];
  durationMin?: number;
}

interface PatientMeResponse {
  patient: {
    _id: string;
    hospitalId: string;
    name: string;
    dob: string;
    gender: string;
    phone: string;
    abhaRef?: string;
    emergencyContact?: string;
  };
  visits: VisitRecord[];
}

export default function PatientHistoryPage() {
  const { data, isLoading } = useSWR<PatientMeResponse>("/api/patients/me", fetcher);
  const [expandedVisits, setExpandedVisits] = React.useState<Record<string, boolean>>({});

  const patient = data?.patient;
  const visits = data?.visits || [];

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
            Chronological clinical records for{" "}
            <strong className="text-slate-800">
              {patient?.name || "Patient Record"}
            </strong>{" "}
            ({patient?.hospitalId || "Loading..."})
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => window.print()}
        >
          <Download className="h-4 w-4" />
          Print / Export (PDF)
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Timeline Column */}
        <div className="lg:col-span-3 space-y-6">
          {visits.length === 0 && !isLoading ? (
            <Card className="p-12 text-center border-dashed border-slate-300">
              <FileText className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-800 text-base">
                No Past Visit Records Found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Completed consultations with prescriptions and diagnoses will appear here chronologically.
              </p>
            </Card>
          ) : (
            <div className="relative border-l-2 border-blue-200 ml-4 sm:ml-6 space-y-8 pl-6 sm:pl-8">
              {visits.map((visit, index) => {
                const isExpanded = expandedVisits[visit._id] ?? (index === 0);
                const visitDate = new Date(visit.startedAt);

                return (
                  <div key={visit._id} className="relative group">
                    {/* Timeline bullet */}
                    <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 h-4 w-4 rounded-full bg-blue-600 border-4 border-white shadow-xs group-hover:scale-110 transition-transform" />

                    {/* Visit Card */}
                    <Card className="border-slate-200 bg-white shadow-sm overflow-hidden transition-all hover:shadow-md">
                      <div
                        onClick={() => toggleVisit(visit._id)}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors border-b border-slate-100"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {visit.departmentId?.name || "Clinical OPD"}
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs font-semibold text-blue-600">
                              {visit.doctorId?.specialization || "Attending Physician"}
                            </span>
                            <Badge variant="outline" className="text-[10px] ml-1 bg-white">
                              {visit.departmentId?.code || "OPD"}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500">
                            {visitDate.toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            • {visitDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                            Completed ({visit.durationMin || 12}m)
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
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Final Clinical Diagnosis
                          </div>
                          <div className="text-base font-bold text-slate-900">
                            {visit.diagnosis}
                          </div>
                          <p className="text-xs text-slate-600 mt-1 italic">
                            Chief Complaint: "{visit.complaint}"
                          </p>
                        </div>

                        {isExpanded && (
                          <div className="space-y-4 pt-3 border-t border-slate-100">
                            {/* Observations & Assessment */}
                            {visit.observations && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-lg text-xs">
                                <div>
                                  <span className="font-semibold text-slate-700 block mb-1">
                                    Clinical Observations:
                                  </span>
                                  <span className="text-slate-600">
                                    {visit.observations}
                                  </span>
                                </div>
                                {visit.assessment && (
                                  <div>
                                    <span className="font-semibold text-slate-700 block mb-1">
                                      Physician Assessment:
                                    </span>
                                    <span className="text-slate-600">
                                      {visit.assessment}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Prescriptions Table */}
                            {visit.prescription && visit.prescription.length > 0 && (
                              <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                                  <Pill className="h-3.5 w-3.5 text-blue-600" />
                                  Prescribed Medications
                                </div>
                                <div className="overflow-x-auto rounded-lg border border-slate-200">
                                  <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                      <tr>
                                        <th className="py-2.5 px-3">Medication</th>
                                        <th className="py-2.5 px-3">Dosage</th>
                                        <th className="py-2.5 px-3">Frequency</th>
                                        <th className="py-2.5 px-3">Duration</th>
                                        <th className="py-2.5 px-3">Special Instructions</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {visit.prescription.map((rx, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50">
                                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                                            {rx.drug}
                                          </td>
                                          <td className="py-2.5 px-3 text-slate-600">{rx.dose}</td>
                                          <td className="py-2.5 px-3">
                                            <Badge variant="outline" className="text-[10px]">
                                              {rx.frequency}
                                            </Badge>
                                          </td>
                                          <td className="py-2.5 px-3 text-slate-600">{rx.duration}</td>
                                          <td className="py-2.5 px-3 text-slate-500 italic">
                                            {rx.notes || "As directed"}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {/* Diagnostic Tests Ordered */}
                            {visit.requestedTests && visit.requestedTests.length > 0 && (
                              <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                                  <Activity className="h-3.5 w-3.5 text-emerald-600" />
                                  Ordered Diagnostic Tests
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {visit.requestedTests.map((test, idx) => (
                                    <Badge
                                      key={idx}
                                      variant="secondary"
                                      className="text-xs bg-slate-100 text-slate-700 font-normal px-2.5 py-1"
                                    >
                                      {test.name}
                                      {test.urgency !== "Routine" && (
                                        <span className="ml-1 text-[10px] text-amber-700 font-bold">
                                          ({test.urgency})
                                        </span>
                                      )}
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
          )}
        </div>

        {/* Sidebar Health Summary */}
        <div className="space-y-6">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                Patient Identity Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block">Full Name:</span>
                <span className="font-semibold text-slate-800 text-sm">
                  {patient?.name || "Loading..."}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Hospital ID:</span>
                <span className="font-semibold text-slate-800">
                  {patient?.hospitalId || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">ABHA Reference:</span>
                <span className="font-semibold text-slate-800">
                  {patient?.abhaRef || "Not Linked"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Date of Birth / Gender:</span>
                <span className="font-semibold text-slate-800 capitalize">
                  {patient?.dob || "N/A"} • {patient?.gender || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Emergency Contact:</span>
                <span className="font-semibold text-slate-800">
                  {patient?.emergencyContact || patient?.phone || "N/A"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-xs bg-blue-50/50">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-xs text-blue-900">
                <Shield className="h-4 w-4 text-blue-600" />
                NABH / ABDM Compatible Record
              </div>
              <p className="text-[11px] text-blue-700 leading-relaxed">
                All clinical consultations and prescriptions are stored immutably with HIPAA-compliant access auditing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
