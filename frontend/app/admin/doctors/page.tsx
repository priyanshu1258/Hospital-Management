"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  UserCheck,
  Search,
  Plus,
  MoreVertical,
  Stethoscope,
  Building,
  Phone,
  Clock,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DoctorItem {
  id: string;
  name: string;
  department: string;
  specialization: string;
  registrationNo: string;
  avgConsultMin: number;
  status: "available" | "busy" | "offline";
  patientsToday: number;
}

const mockDoctors: DoctorItem[] = [
  {
    id: "doc-1",
    name: "Dr. Priya Sharma",
    department: "Cardiology",
    specialization: "Interventional Cardiology",
    registrationNo: "MCI-2018-4421",
    avgConsultMin: 11.4,
    status: "available",
    patientsToday: 18,
  },
  {
    id: "doc-2",
    name: "Dr. Sanjay Patel",
    department: "Neurology",
    specialization: "Stroke & Neuro-critical Care",
    registrationNo: "MCI-2015-8812",
    avgConsultMin: 14.2,
    status: "busy",
    patientsToday: 14,
  },
  {
    id: "doc-3",
    name: "Dr. Vikram Singh",
    department: "Orthopedics",
    specialization: "Joint Replacement & Arthroscopy",
    registrationNo: "MCI-2019-1094",
    avgConsultMin: 12.0,
    status: "available",
    patientsToday: 16,
  },
  {
    id: "doc-4",
    name: "Dr. Rajesh Kumar",
    department: "General Medicine",
    specialization: "Internal Medicine & Diabetology",
    registrationNo: "MCI-2012-7721",
    avgConsultMin: 9.8,
    status: "busy",
    patientsToday: 24,
  },
  {
    id: "doc-5",
    name: "Dr. Anjali Gupta",
    department: "General Medicine",
    specialization: "Family Medicine & Preventive Care",
    registrationNo: "MCI-2020-3349",
    avgConsultMin: 10.5,
    status: "offline",
    patientsToday: 12,
  },
];

export default function AdminDoctorsPage() {
  const [search, setSearch] = React.useState("");

  const filteredDoctors = mockDoctors.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.department.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Medical Staff & Doctor Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Directory of clinical physicians, department allocations, and consultation tempos
          </p>
        </div>

        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="h-4 w-4" />
          Add New Doctor
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by physician name, department, or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Doctors Table */}
      <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <tr>
                  <th className="p-3.5">Doctor Name</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Specialization</th>
                  <th className="p-3.5">Registration No</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Avg Time</th>
                  <th className="p-3.5">Today&apos;s Consultations</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDoctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs">
                          {doc.name.replace("Dr. ", "").substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{doc.name}</p>
                          <p className="text-[10px] text-slate-400">Apollo Metro Staff</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium">{doc.department}</td>
                    <td className="p-3.5 text-slate-600">{doc.specialization}</td>
                    <td className="p-3.5 font-mono text-slate-500">{doc.registrationNo}</td>
                    <td className="p-3.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full text-[10px] font-bold border",
                          doc.status === "available"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : doc.status === "busy"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        )}
                      >
                        <span className="mr-1 h-1.5 w-1.5 rounded-full bg-current inline-block" />
                        {doc.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-slate-700">{doc.avgConsultMin} min</td>
                    <td className="p-3.5 font-bold tabular-nums text-slate-900">
                      {doc.patientsToday} patients
                    </td>
                    <td className="p-3.5 text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600">
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
