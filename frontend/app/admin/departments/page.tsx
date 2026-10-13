"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Plus,
  Users,
  Clock,
  Activity,
  CheckCircle2,
  Settings,
  UserCheck,
} from "lucide-react";

interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  description: string;
  avgConsultationMin: number;
  isActive: boolean;
  activeDoctors: number;
  currentQueue: number;
}

const mockDepartments: DepartmentItem[] = [
  {
    id: "dept-1",
    name: "Cardiology",
    code: "CARD",
    description: "Heart diseases, hypertension management, and electrophysiology OPD",
    avgConsultationMin: 12,
    isActive: true,
    activeDoctors: 2,
    currentQueue: 8,
  },
  {
    id: "dept-2",
    name: "Neurology",
    code: "NEURO",
    description: "Brain, spinal cord, headache, epilepsy, and peripheral neuropathy care",
    avgConsultationMin: 15,
    isActive: true,
    activeDoctors: 1,
    currentQueue: 5,
  },
  {
    id: "dept-3",
    name: "Orthopedics",
    code: "ORTHO",
    description: "Musculoskeletal injuries, joint replacements, trauma, and spine care",
    avgConsultationMin: 12,
    isActive: true,
    activeDoctors: 1,
    currentQueue: 6,
  },
  {
    id: "dept-4",
    name: "General Medicine",
    code: "GEN",
    description: "Primary adult care, infectious diseases, metabolic, and chronic care",
    avgConsultationMin: 10,
    isActive: true,
    activeDoctors: 2,
    currentQueue: 10,
  },
];

export default function AdminDepartmentsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Hospital OPD Departments
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure clinical units, consultation duration benchmarks, and parallel queue lanes
          </p>
        </div>

        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="h-4 w-4" />
          Add Department
        </Button>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockDepartments.map((dept) => (
          <Card
            key={dept.id}
            className="border-slate-200 bg-white hover:border-slate-300 shadow-sm transition-all"
          >
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-bold">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-bold text-slate-900">
                      {dept.name}
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-xs font-bold bg-slate-50">
                      {dept.code}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                    Active OPD Unit
                  </span>
                </div>
              </div>

              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                <Settings className="h-4 w-4" />
              </Button>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed min-h-[36px]">
                {dept.description}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Avg Consult</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {dept.avgConsultationMin} min
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-100">
                  <span className="text-blue-600 block text-[10px] font-semibold">Active Doctors</span>
                  <span className="font-bold text-blue-900 tabular-nums">
                    {dept.activeDoctors} MDs
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-100">
                  <span className="text-amber-700 block text-[10px] font-semibold">In Queue</span>
                  <span className="font-bold text-amber-900 tabular-nums">
                    {dept.currentQueue} waiting
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
