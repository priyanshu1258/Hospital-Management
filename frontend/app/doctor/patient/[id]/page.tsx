"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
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
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PatientDetailResponse {
  patient: {
    _id: string;
    hospitalId: string;
    name: string;
    dob: string;
    gender: string;
    phone: string;
    address: string;
    emergencyContact: string;
    abhaRef?: string;
  };
  visits: Array<{
    _id: string;
    diagnosis: string;
    complaint: string;
    observations?: string;
    assessment?: string;
    startedAt: string;
    durationMin?: number;
    departmentId?: { name: string; code: string };
    doctorId?: { specialization: string; registrationNo: string };
    prescription?: Array<{ drug: string; dose: string; frequency: string; duration: string; notes?: string }>;
    requestedTests?: Array<{ name: string; urgency: string }>;
  }>;
  reports: Array<{
    _id: string;
    title: string;
    type: string;
    fileUrl: string;
    uploadedAt: string;
  }>;
}

export default function DoctorPatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = (params?.id as string) || "";

  const { data, isLoading } = useSWR<PatientDetailResponse>(
    patientId ? `/api/patients/${patientId}` : null,
    fetcher
  );

  const patient = data?.patient;
  const visits = data?.visits || [];
  const reports = data?.reports || [];

  const initials = patient?.name
    ? patient.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "PT";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="text-slate-600 gap-1.5 pl-0 hover:pl-1 transition-all cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workstation
        </Button>
      </div>

      {/* Patient Header Banner */}
      <Card className="border-slate-200 bg-white shadow-xs overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 font-bold text-2xl shadow-xs">
                {initials}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {patient?.name || (isLoading ? "Loading patient chart..." : "Patient Details")}
                  </h1>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs capitalize">
                    {patient?.gender || "Patient"} • {patient?.dob || "N/A"}
                  </Badge>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
                    Registered Patient
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    Hospital ID:{" "}
                    <strong className="text-slate-800">{patient?.hospitalId || "Loading..."}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    ABHA:{" "}
                    <strong className="text-slate-800">{patient?.abhaRef || "Not Linked"}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Phone: <strong className="text-slate-800">{patient?.phone || "N/A"}</strong>
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs">
                <Link href="/doctor/dashboard">
                  <Stethoscope className="mr-1.5 h-3.5 w-3.5" />
                  View Queue Roster
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs: Timeline / Reports / Prescriptions / Demographics */}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList className="bg-slate-100 p-1 border border-slate-200 rounded-lg">
          <TabsTrigger value="timeline" className="text-xs font-semibold gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Clinical Timeline ({visits.length})
          </TabsTrigger>
          <TabsTrigger value="prescriptions" className="text-xs font-semibold gap-1.5">
            <Pill className="h-3.5 w-3.5" />
            Medications & Prescriptions
          </TabsTrigger>
          <TabsTrigger value="reports" className="text-xs font-semibold gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Diagnostic Reports ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="vitals" className="text-xs font-semibold gap-1.5">
            <Activity className="h-3.5 w-3.5" />
            Demographics & Vitals
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Timeline */}
        <TabsContent value="timeline" className="space-y-4">
          {visits.length === 0 ? (
            <Card className="p-10 text-center border-dashed border-slate-300">
              <Calendar className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No Past Visits Recorded</p>
              <p className="text-xs text-slate-500">Completed visits will appear here.</p>
            </Card>
          ) : (
            visits.map((v) => (
              <Card key={v._id} className="border-slate-200 shadow-xs">
                <CardHeader className="bg-slate-50/50 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                  <div className="space-y-0.5">
                    <CardTitle className="text-base font-bold text-slate-900">
                      {v.diagnosis}
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      {new Date(v.startedAt).toLocaleDateString()} • {v.departmentId?.name || "OPD Clinic"} (
                      {v.departmentId?.code || "OPD"})
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Duration: {v.durationMin || 12}m
                  </Badge>
                </CardHeader>
                <CardContent className="p-4 space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">Chief Complaint:</span>
                    <span className="text-slate-600 italic">"{v.complaint}"</span>
                  </div>
                  {v.observations && (
                    <div>
                      <span className="font-semibold text-slate-700 block mb-0.5">Observations:</span>
                      <span className="text-slate-600">{v.observations}</span>
                    </div>
                  )}
                  {v.prescription && v.prescription.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="font-semibold text-slate-700 block mb-1">Prescriptions:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {v.prescription.map((rx, idx) => (
                          <Badge key={idx} variant="secondary" className="text-[11px] font-normal">
                            {rx.drug} ({rx.dose} • {rx.frequency})
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Tab 2: Prescriptions */}
        <TabsContent value="prescriptions" className="space-y-4">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">
                All Prescribed Medications
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {visits.flatMap((v) => v.prescription || []).map((rx, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{rx.drug}</span>
                      <span className="text-slate-500">
                        {rx.dose} • {rx.frequency} • Duration: {rx.duration}
                      </span>
                    </div>
                    {rx.notes && <span className="text-slate-600 italic">{rx.notes}</span>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Reports */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reports.map((r) => (
              <Card key={r._id} className="border-slate-200 shadow-xs p-4 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-900">{r.title}</h4>
                  <p className="text-xs text-slate-500 uppercase">
                    {r.type} • {new Date(r.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline" className="text-xs">
                  <a href={r.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    View
                  </a>
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tab 4: Vitals & Demographics */}
        <TabsContent value="vitals" className="space-y-4">
          <Card className="border-slate-200 shadow-xs p-6 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block text-[11px]">Address</span>
                <span className="font-semibold text-slate-800 text-sm">{patient?.address || "N/A"}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block text-[11px]">Emergency Contact</span>
                <span className="font-semibold text-slate-800 text-sm">{patient?.emergencyContact || "N/A"}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block text-[11px]">Hospital ID</span>
                <span className="font-semibold text-slate-800 text-sm font-mono">{patient?.hospitalId}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block text-[11px]">ABHA Reference</span>
                <span className="font-semibold text-slate-800 text-sm">{patient?.abhaRef || "Not linked"}</span>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
