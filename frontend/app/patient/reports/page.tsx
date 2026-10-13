"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FileText,
  Download,
  Eye,
  Filter,
  HardDrive,
  Upload,
  Calendar,
  Building,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReportItem {
  id: string;
  type: "blood" | "ecg" | "xray" | "mri" | "other";
  typeLabel: string;
  title: string;
  labName: string;
  date: string;
  fileSize: string;
  department: string;
  doctor: string;
}

const mockReports: ReportItem[] = [
  {
    id: "rep-1",
    type: "ecg",
    typeLabel: "ECG",
    title: "12-Lead Electrocardiogram (ECG)",
    labName: "Apollo Metro Cardiac Diagnostics",
    date: "12 Jan 2025",
    fileSize: "1.4 MB",
    department: "Cardiology",
    doctor: "Dr. Priya Sharma",
  },
  {
    id: "rep-2",
    type: "blood",
    typeLabel: "Blood Work",
    title: "Comprehensive Lipid Profile & HbA1c",
    labName: "City Care Central Pathology",
    date: "10 Jan 2025",
    fileSize: "840 KB",
    department: "Cardiology",
    doctor: "Dr. Priya Sharma",
  },
  {
    id: "rep-3",
    type: "blood",
    typeLabel: "Blood Work",
    title: "Complete Blood Count (CBC) with ESR",
    labName: "City Care Central Pathology",
    date: "04 Nov 2024",
    fileSize: "620 KB",
    department: "General Medicine",
    doctor: "Dr. Rajesh Kumar",
  },
  {
    id: "rep-4",
    type: "xray",
    typeLabel: "X-Ray",
    title: "X-Ray Right Knee (AP & Lateral Views)",
    labName: "Metro Imaging & Radiology Center",
    date: "21 Aug 2024",
    fileSize: "3.8 MB",
    department: "Orthopedics",
    doctor: "Dr. Vikram Singh",
  },
  {
    id: "rep-5",
    type: "ecg",
    typeLabel: "ECG",
    title: "24-Hour Ambulatory Holter Monitor",
    labName: "Apollo Metro Cardiac Diagnostics",
    date: "15 Jul 2024",
    fileSize: "4.2 MB",
    department: "Cardiology",
    doctor: "Dr. Priya Sharma",
  },
  {
    id: "rep-6",
    type: "mri",
    typeLabel: "MRI Scan",
    title: "MRI Lumbar Spine Screening",
    labName: "Premier Neuro-Imaging Institute",
    date: "10 Feb 2024",
    fileSize: "3.4 MB",
    department: "Neurology",
    doctor: "Dr. Sanjay Patel",
  },
];

export default function PatientReportsPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");

  const categories = [
    { id: "all", label: "All Reports", count: mockReports.length },
    { id: "blood", label: "Blood Work", count: mockReports.filter((r) => r.type === "blood").length },
    { id: "ecg", label: "ECG", count: mockReports.filter((r) => r.type === "ecg").length },
    { id: "xray", label: "X-Ray", count: mockReports.filter((r) => r.type === "xray").length },
    { id: "mri", label: "MRI Scan", count: mockReports.filter((r) => r.type === "mri").length },
  ];

  const filteredReports =
    selectedCategory === "all"
      ? mockReports
      : mockReports.filter((r) => r.type === selectedCategory);

  const getTypeBadgeStyle = (type: string) => {
    switch (type) {
      case "blood":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "ecg":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "xray":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "mri":
        return "bg-purple-50 text-purple-700 border-purple-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Diagnostic Reports & Documents
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verified laboratory investigations and clinical imaging
          </p>
        </div>

        {/* Cloud Storage Quota Widget */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex items-center gap-4 self-start sm:self-auto">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="font-semibold text-slate-700">Storage Used</span>
              <span className="font-mono text-slate-500 tabular-nums">14.2 MB / 100 MB</span>
            </div>
            <div className="w-40 mt-1.5 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: "14.2%" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5",
              selectedCategory === cat.id
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <span>{cat.label}</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.2 text-[10px]",
                selectedCategory === cat.id ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-500"
              )}
            >
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReports.map((report) => (
          <Card
            key={report.id}
            className="border-slate-200 bg-white hover:border-slate-300 hover:shadow-md transition-all overflow-hidden"
          >
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={cn("text-xs font-bold px-2 py-0.5 border", getTypeBadgeStyle(report.type))}
                  >
                    {report.typeLabel}
                  </Badge>
                  <span className="text-xs text-slate-400 font-mono tabular-nums">
                    {report.fileSize}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {report.title}
                </h3>

                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{report.labName}</span>
                </p>

                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Report Date: {report.date}</span>
                  <span className="text-slate-300">•</span>
                  <span>{report.doctor}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Verified Lab PDF
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs text-slate-700"
                    onClick={() => alert(`Opening ${report.title}`)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 gap-1.5 text-xs bg-blue-600 hover:bg-blue-700"
                    onClick={() => alert(`Downloading ${report.title}`)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
