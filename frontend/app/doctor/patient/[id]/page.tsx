"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Activity,
  FileText,
  Pill,
  Heart,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  Download,
  Stethoscope,
  Plus,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function DoctorPatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string || "HSP-2025-000123";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="text-slate-600 gap-1.5 pl-0 hover:pl-1 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workstation
        </Button>
      </div>

      {/* Patient Header Banner */}
      <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 font-bold text-2xl shadow-xs">
                RK
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Ravi Kumar
                  </h1>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                    Male, 30 Yrs
                  </Badge>
                  <Badge variant="outline" className="font-mono text-slate-700 border-slate-300 text-xs">
                    {patientId}
                  </Badge>
                  <Badge className="bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                    Blood: O+
                  </Badge>
                </div>

                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>ABHA: <strong className="font-mono text-slate-700">91-8273-1928-11</strong></span>
                  <span>•</span>
                  <span>Phone: <strong className="text-slate-700">+91 98765 43210</strong></span>
                  <span>•</span>
                  <span>Emergency: <strong className="text-slate-700">Sunita (Spouse) +91 98765 11223</strong></span>
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-slate-700">Allergies:</span>
                  <Badge variant="destructive" className="text-[10px] bg-red-100 text-red-800 border-red-200">
                    <AlertTriangle className="mr-1 h-3 w-3" /> Penicillin (Severe)
                  </Badge>
                  <Badge variant="secondary" className="text-[10px]">
                    Dust Mites
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                size="default"
                onClick={() => router.push(`/doctor/consultation/V-NEW-${patientId}`)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5 shadow-sm"
              >
                <Stethoscope className="h-4 w-4" />
                Start New Consultation
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Container */}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList className="bg-slate-100 p-1 border border-slate-200">
          <TabsTrigger value="timeline" className="gap-2">
            <Activity className="h-4 w-4" />
            Clinical Timeline
          </TabsTrigger>
          <TabsTrigger value="reports" className="gap-2">
            <FileText className="h-4 w-4" />
            Diagnostic Reports (6)
          </TabsTrigger>
          <TabsTrigger value="prescriptions" className="gap-2">
            <Pill className="h-4 w-4" />
            Active Prescriptions
          </TabsTrigger>
          <TabsTrigger value="vitals" className="gap-2">
            <Heart className="h-4 w-4" />
            Vitals Flowsheet
          </TabsTrigger>
        </TabsList>

        {/* 1. Timeline Tab */}
        <TabsContent value="timeline" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Longitudinal Visit History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">Cardiology OPD</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-semibold text-blue-600">Dr. Priya Sharma</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">12 Jan 2025</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-700">Diagnosis: </span>
                  <span className="text-xs text-slate-800">
                    Stage 1 Essential Hypertension with mild tachycardia.
                  </span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-100 text-xs space-y-1">
                  <p className="font-semibold text-slate-700">Prescribed:</p>
                  <p className="text-slate-600">• Amlodipine 5mg (1-0-0) x 30 days</p>
                  <p className="text-slate-600">• Metoprolol Succinate 25mg (0-0-1) x 30 days</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">General Medicine</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-semibold text-blue-600">Dr. Rajesh Kumar</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">04 Nov 2024</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-700">Diagnosis: </span>
                  <span className="text-xs text-slate-800">
                    Acute Bronchitis & Pharyngitis
                  </span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-100 text-xs space-y-1">
                  <p className="font-semibold text-slate-700">Prescribed:</p>
                  <p className="text-slate-600">• Amoxicillin + Clavulanate 625mg (1-0-1) x 5 days</p>
                  <p className="text-slate-600">• Paracetamol 650mg SOS</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold text-slate-900">
                Laboratory & Imaging Files
              </CardTitle>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Upload New Report
              </Button>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100">
                <div className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">12-Lead Electrocardiogram</p>
                    <p className="text-slate-500">ECG • 12 Jan 2025 • Apollo Cardiac Lab</p>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs">
                    <Eye className="h-3.5 w-3.5" /> View PDF
                  </Button>
                </div>

                <div className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">Comprehensive Lipid Profile</p>
                    <p className="text-slate-500">Blood Work • 10 Jan 2025 • City Care Pathology</p>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs">
                    <Eye className="h-3.5 w-3.5" /> View PDF
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Prescriptions Tab */}
        <TabsContent value="prescriptions" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Active & Ongoing Pharmacotherapy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <tr>
                      <th className="p-3">Drug Name</th>
                      <th className="p-3">Dose</th>
                      <th className="p-3">Frequency</th>
                      <th className="p-3">Prescribed By</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-3 font-bold text-slate-900">Telmisartan</td>
                      <td className="p-3">40mg</td>
                      <td className="p-3">1-0-0 (Morning)</td>
                      <td className="p-3">Dr. Priya Sharma</td>
                      <td className="p-3">
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                          Active
                        </Badge>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-900">Atorvastatin</td>
                      <td className="p-3">10mg</td>
                      <td className="p-3">0-0-1 (Bedtime)</td>
                      <td className="p-3">Dr. Priya Sharma</td>
                      <td className="p-3">
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                          Active
                        </Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. Vitals Flowsheet Tab */}
        <TabsContent value="vitals" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Vitals Flowsheet Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3">BP (mmHg)</th>
                      <th className="p-3">Pulse (bpm)</th>
                      <th className="p-3">Temp (°F)</th>
                      <th className="p-3">Weight (kg)</th>
                      <th className="p-3">SpO2 (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    <tr>
                      <td className="p-3 font-sans font-semibold">12 Jan 2025</td>
                      <td className="p-3 text-red-600 font-bold">142/90</td>
                      <td className="p-3">88</td>
                      <td className="p-3">98.4</td>
                      <td className="p-3">74.0</td>
                      <td className="p-3">98%</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-sans font-semibold">04 Nov 2024</td>
                      <td className="p-3">124/80</td>
                      <td className="p-3">92</td>
                      <td className="p-3 text-amber-600">100.8</td>
                      <td className="p-3">75.0</td>
                      <td className="p-3">97%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
