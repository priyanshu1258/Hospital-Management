"use client";

import * as React from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FileText,
  Download,
  Eye,
  Filter,
  HardDrive,
  Calendar,
  Building,
  CheckCircle,
  Activity,
  Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReportDoc {
  _id: string;
  type: "blood" | "ecg" | "xray" | "mri" | "pdf" | "other";
  title: string;
  fileUrl: string;
  mimeType?: string;
  sizeBytes?: number;
  uploadedAt: string;
  uploadedBy?: { name: string; email: string };
  metadata?: { labName?: string; testDate?: string };
}

interface ReportsResponse {
  reports: ReportDoc[];
}

export default function PatientReportsPage() {
  const [selectedType, setSelectedType] = React.useState<string>("all");

  const { data, isLoading } = useSWR<ReportsResponse>(
    selectedType === "all" ? "/api/reports" : `/api/reports?type=${selectedType}`,
    fetcher
  );

  const reports = data?.reports || [];

  const filterTabs = [
    { id: "all", label: "All Reports" },
    { id: "blood", label: "Blood Work" },
    { id: "ecg", label: "ECG / Echo" },
    { id: "xray", label: "X-Ray / Imaging" },
    { id: "mri", label: "MRI / CT" },
    { id: "other", label: "Other Labs" },
  ];

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "1.2 MB";
    if (bytes < 1024 * 1024) {
      return `${Math.round(bytes / 1024)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "blood":
        return <Badge className="bg-red-50 text-red-700 border-red-200 text-xs">Blood Test</Badge>;
      case "ecg":
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-xs">ECG</Badge>;
      case "xray":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-xs">X-Ray</Badge>;
      case "mri":
        return <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-xs">MRI Scan</Badge>;
      default:
        return <Badge className="bg-slate-50 text-slate-700 border-slate-200 text-xs">Diagnostic Lab</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Diagnostic Reports & Lab Results
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Access, view, and securely download your clinical pathology and imaging reports.
          </p>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {filterTabs.map((tab) => (
          <Button
            key={tab.id}
            variant={selectedType === tab.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedType(tab.id)}
            className={cn(
              "rounded-full text-xs shrink-0 cursor-pointer",
              selectedType === tab.id
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "text-slate-600 hover:text-slate-900 border-slate-200"
            )}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Main Grid: Reports List + Storage Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Reports Cards Grid */}
        <div className="lg:col-span-3">
          {reports.length === 0 && !isLoading ? (
            <Card className="p-12 text-center border-dashed border-slate-300">
              <FileText className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-800 text-base">
                No Diagnostic Reports Found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No diagnostic reports match the selected category.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reports.map((report) => (
                <Card
                  key={report._id}
                  className="border-slate-200 bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                        {report.type === "xray" || report.type === "mri" ? (
                          <ImageIcon className="h-5 w-5" />
                        ) : report.type === "ecg" ? (
                          <Activity className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </div>
                      <div>{getTypeBadge(report.type)}</div>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
                        {report.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Building className="h-3 w-3 text-slate-400 shrink-0" />
                        {report.metadata?.labName || "Apollo Metro Central Pathology Lab"}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{new Date(report.uploadedAt).toLocaleDateString()}</span>
                      <span>{formatFileSize(report.sizeBytes)}</span>
                    </div>
                  </CardContent>

                  <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center gap-2">
                    <Button asChild size="sm" variant="outline" className="flex-1 text-xs">
                      <a href={report.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        View Report
                      </a>
                    </Button>
                    <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs">
                      <a href={report.fileUrl} download target="_blank" rel="noopener noreferrer">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Storage Widget & Info */}
        <div className="space-y-6">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-blue-600" />
                Cloud Health Vault
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-slate-600 mb-1.5 font-medium">
                  <span>Vault Allocation</span>
                  <span className="font-bold text-slate-900">
                    {reports.length * 1.5} MB / 100 MB
                  </span>
                </div>
                <Progress value={Math.min(100, reports.length * 1.5)} className="h-2" />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-slate-600">
                <div className="flex justify-between">
                  <span>Total Reports:</span>
                  <strong className="text-slate-800">{reports.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Storage Provider:</span>
                  <strong className="text-slate-800">Cloudinary Secure</strong>
                </div>
                <div className="flex justify-between">
                  <span>Max File Size:</span>
                  <strong className="text-slate-800">10 MB</strong>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
