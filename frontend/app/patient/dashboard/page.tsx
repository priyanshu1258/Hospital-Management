"use client";

import * as React from "react";
import Link from "next/link";
import { TokenCard } from "@/components/queue/TokenCard";
import { KpiCard } from "@/components/common/KpiCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  FileText,
  Activity,
  ArrowRight,
  AlertCircle,
  Pill,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

export default function PatientDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header Profile Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Namaste, Ravi Kumar
            </h1>
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs">
              Active Patient
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Hospital ID: <strong className="text-slate-700">HSP-2025-000123</strong></span>
            <span>•</span>
            <span>ABHA Reference: <strong className="text-slate-700">91-8273-1928-11</strong></span>
            <span>•</span>
            <span>Blood Group: <strong className="text-slate-700">O+ Positive</strong></span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/patient/history">
              <Calendar className="mr-2 h-4 w-4" />
              History
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Link href="/patient/queue">
              <Clock className="mr-2 h-4 w-4" />
              Live Queue Tracking
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Alert: Active Queue Status */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-3">
        <Activity className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="flex-1 text-sm">
          <span className="font-semibold text-blue-900">Your token C-042 is next in line!</span>
          <p className="text-blue-700 mt-0.5">
            Please proceed to Room 302, 3rd Floor (Cardiology Department). Dr. Sharma will call your token shortly.
          </p>
        </div>
        <Button size="sm" asChild variant="default" className="bg-blue-600 hover:bg-blue-700 shrink-0">
          <Link href="/patient/queue">View Stepper</Link>
        </Button>
      </div>

      {/* Hero Token Card + Quick KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <TokenCard
            tokenNumber={42}
            departmentName="Cardiology OPD"
            departmentCode="CARD"
            position={2}
            estimatedWaitMin={14}
            status="called"
            doctorName="Dr. Priya Sharma"
          />
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <KpiCard
            title="Total Consultations"
            value="14"
            icon={<FileText className="h-5 w-5" />}
            changeLabel="Across 3 Departments"
          />
          <KpiCard
            title="Active Prescriptions"
            value="3"
            icon={<Pill className="h-5 w-5" />}
            changeLabel="Updated 3 days ago"
          />
          <KpiCard
            title="Lab Reports on File"
            value="8"
            icon={<Activity className="h-5 w-5" />}
            changeLabel="Latest: Lipid Profile"
          />
          <KpiCard
            title="Avg OPD Wait Saved"
            value="26m"
            icon={<Clock className="h-5 w-5" />}
            change={32}
            trend="up"
            changeLabel="Compared to manual queue"
          />
        </div>
      </div>

      {/* Two Column Grid: Recent Visits & Active Prescriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Visits */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recent Consultations
            </CardTitle>
            <Link
              href="/patient/history"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>15 Jan 2025 • Cardiology</span>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                  Completed
                </Badge>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Dr. Priya Sharma — Mild Hypertension Check
              </p>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                Assessment: Blood pressure slightly elevated at 138/88 mmHg. Advised low-sodium diet and Telmisartan.
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>02 Dec 2024 • General Medicine</span>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                  Completed
                </Badge>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Dr. Rajesh Kumar — Seasonal Bronchitis Follow-up
              </p>
              <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                Assessment: Chest clear on auscultation. Inhaler dosage reduced.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Active Prescriptions & Lab Reports */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Current Medications
            </CardTitle>
            <Link
              href="/patient/reports"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              Reports & Rx <ChevronRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-white shadow-xs">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                  Rx
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Telmisartan 40mg</p>
                  <p className="text-xs text-slate-500">1 tablet once daily (After Breakfast) • 30 days</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs text-blue-700 bg-blue-50 border-blue-200">
                Active
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-white shadow-xs">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                  Rx
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Atorvastatin 10mg</p>
                  <p className="text-xs text-slate-500">1 tablet at bedtime • 60 days</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs text-blue-700 bg-blue-50 border-blue-200">
                Active
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
