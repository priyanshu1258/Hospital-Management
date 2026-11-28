"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Building, Clock, Users, ArrowUpRight, Stethoscope, HeartPulse, Brain, Bone, Baby, ShieldAlert } from "lucide-react";

interface DeptCardData {
  id: string;
  name: string;
  category: "emergency" | "outpatient" | "specialty";
  code: string;
  room: string;
  leadDoctor: string;
  avgTimeMin: number;
  waitingCount: number;
  symptoms: string[];
}

const DEPARTMENTS_DATA: DeptCardData[] = [
  {
    id: "cardio",
    name: "Cardiology",
    category: "specialty",
    code: "CARD",
    room: "Suite 3B",
    leadDoctor: "Dr. A. Sharma",
    avgTimeMin: 14,
    waitingCount: 3,
    symptoms: ["Chest pain", "Hypertension", "Arrhythmia", "ECG testing"],
  },
  {
    id: "emergency",
    name: "Emergency & Trauma",
    category: "emergency",
    code: "EMRG",
    room: "Trauma Bay 1-4",
    leadDoctor: "Dr. R. Mehta (Triage)",
    avgTimeMin: 15,
    waitingCount: 1,
    symptoms: ["Acute trauma", "Severe fractures", "Unconsciousness", "Cardiac arrest"],
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    category: "outpatient",
    code: "PED",
    room: "Suite 102",
    leadDoctor: "Dr. N. Patel",
    avgTimeMin: 12,
    waitingCount: 5,
    symptoms: ["Child immunizations", "Pediatric fever", "Growth checks", "Viral infections"],
  },
  {
    id: "ortho",
    name: "Orthopedics",
    category: "specialty",
    code: "ORTH",
    room: "Suite 204",
    leadDoctor: "Dr. V. Rao",
    avgTimeMin: 10,
    waitingCount: 2,
    symptoms: ["Joint pain", "Sprains", "Post-op cast check", "Spine alignment"],
  },
  {
    id: "genmed",
    name: "General Medicine",
    category: "outpatient",
    code: "GEN",
    room: "Suites 101-103",
    leadDoctor: "Dr. K. Verma",
    avgTimeMin: 11,
    waitingCount: 6,
    symptoms: ["Fever", "Cough", "Diabetes management", "Routine checkups"],
  },
  {
    id: "neuro",
    name: "Neurology",
    category: "specialty",
    code: "NEUR",
    room: "Suite 401",
    leadDoctor: "Dr. S. Mukherjee",
    avgTimeMin: 18,
    waitingCount: 1,
    symptoms: ["Migraines", "Seizures", "Neuropathy", "Vertigo"],
  },
];

interface DepartmentDirectoryProps {
  onSelectDepartment?: (deptName: string) => void;
}

export function DepartmentDirectory({ onSelectDepartment }: DepartmentDirectoryProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<"all" | "emergency" | "outpatient" | "specialty">("all");

  const filteredDepts = DEPARTMENTS_DATA.filter((dept) => {
    const matchesCategory = selectedCategory === "all" || dept.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.leadDoctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.symptoms.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="departments" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <Building className="h-3.5 w-3.5" />
            <span>Clinical Directory</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Hospital Departments & Live Availability
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Find the right clinical service for your symptoms, inspect on-duty specialists, and test
            queue wait times.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="max-w-4xl mx-auto mb-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by department, doctor, symptom..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-xs"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl text-xs w-full sm:w-auto justify-center">
            {[
              { key: "all", label: "All Departments" },
              { key: "emergency", label: "Emergency" },
              { key: "specialty", label: "Specialties" },
              { key: "outpatient", label: "Outpatient" },
            ].map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key as any)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  selectedCategory === cat.key
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {filteredDepts.map((dept) => (
            <div
              key={dept.id}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                    {dept.name}
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">{dept.room}</span>
                </div>
                <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                  {dept.code}
                </span>
              </div>

              {/* Doctor & Timing */}
              <div className="py-3 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-medium text-slate-800">
                  <Stethoscope className="h-3.5 w-3.5 text-blue-600" />
                  <span>Lead: {dept.leadDoctor}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    ~{dept.avgTimeMin}m consult
                  </span>
                  <span className="font-semibold text-blue-600">
                    {dept.waitingCount} currently in queue
                  </span>
                </div>
              </div>

              {/* Symptoms / Tags */}
              <div className="pt-2 flex flex-wrap gap-1">
                {dept.symptoms.map((symptom, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[10px] text-slate-600"
                  >
                    {symptom}
                  </span>
                ))}
              </div>

              {/* Action */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectDepartment?.(dept.name)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>Test in Estimator</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href="/login"
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Join Queue &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
