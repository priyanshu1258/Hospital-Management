"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calculator,
  Clock,
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Info,
  Sparkles,
} from "lucide-react";

interface DeptConfig {
  name: string;
  code: string;
  avgConsultationMin: number;
  activeDoctors: number;
  badge: string;
}

const DEPARTMENTS: Record<string, DeptConfig> = {
  Cardiology: {
    name: "Cardiology",
    code: "CARD",
    avgConsultationMin: 14,
    activeDoctors: 2,
    badge: "ECG & Cardiac Care",
  },
  "Emergency & Trauma": {
    name: "Emergency & Trauma",
    code: "EMRG",
    avgConsultationMin: 15,
    activeDoctors: 3,
    badge: "24/7 STAT Resuscitation",
  },
  Pediatrics: {
    name: "Pediatrics",
    code: "PED",
    avgConsultationMin: 12,
    activeDoctors: 2,
    badge: "Child Health & Vaccinations",
  },
  Orthopedics: {
    name: "Orthopedics",
    code: "ORTH",
    avgConsultationMin: 10,
    activeDoctors: 2,
    badge: "Fractures & Joints",
  },
  "General Medicine": {
    name: "General Medicine",
    code: "GEN",
    avgConsultationMin: 11,
    activeDoctors: 3,
    badge: "Primary Outpatient Clinic",
  },
  Neurology: {
    name: "Neurology",
    code: "NEUR",
    avgConsultationMin: 18,
    activeDoctors: 1,
    badge: "Neuro & Spine",
  },
};

const PRIORITIES = [
  {
    level: 0,
    code: "P0",
    name: "Emergency (STAT)",
    description: "Acute life threat, cardiac arrest, severe trauma",
    color: "border-red-400 bg-red-50 text-red-900",
    scoreBase: 400,
  },
  {
    level: 1,
    code: "P1",
    name: "Urgent Case",
    description: "High distress, chest pain, uncontrolled fever",
    color: "border-amber-400 bg-amber-50 text-amber-900",
    scoreBase: 300,
  },
  {
    level: 2,
    code: "P2",
    name: "Scheduled Appointment",
    description: "Pre-booked clinical consultation slot",
    color: "border-blue-400 bg-blue-50 text-blue-900",
    scoreBase: 200,
  },
  {
    level: 3,
    code: "P3",
    name: "Routine Walk-in",
    description: "General consultation, prescription refill, follow-up",
    color: "border-slate-300 bg-slate-50 text-slate-800",
    scoreBase: 100,
  },
];

interface WaitTimeCalculatorProps {
  selectedDeptName?: string;
}

export function WaitTimeCalculator({ selectedDeptName = "Cardiology" }: WaitTimeCalculatorProps) {
  const [selectedDept, setSelectedDept] = React.useState<string>(selectedDeptName);
  const [selectedPriority, setSelectedPriority] = React.useState<number>(2); // P2 default
  const [patientsAhead, setPatientsAhead] = React.useState<number>(4);
  const [shiftTime, setShiftTime] = React.useState<"morning" | "afternoon" | "evening">("morning");

  // Keep synced if parent changes selected department
  React.useEffect(() => {
    if (selectedDeptName && DEPARTMENTS[selectedDeptName]) {
      setSelectedDept(selectedDeptName);
    }
  }, [selectedDeptName]);

  const dept = DEPARTMENTS[selectedDept] || DEPARTMENTS["Cardiology"];
  const priorityInfo = PRIORITIES.find((p) => p.level === selectedPriority) || PRIORITIES[2];

  // Shift multiplier for doctor availability
  const shiftMultiplier = shiftTime === "morning" ? 1.0 : shiftTime === "afternoon" ? 0.9 : 0.8;
  const effectiveDoctors = Math.max(1, Math.round(dept.activeDoctors * shiftMultiplier));

  // MediQueue formula calculation
  let estimatedWaitMin = 0;
  let fifoWaitMin = 0;

  if (selectedPriority === 0) {
    // P0 STAT emergency: Immediate preemption / direct room allocation
    estimatedWaitMin = 1.5;
    fifoWaitMin = Math.round(patientsAhead * dept.avgConsultationMin);
  } else if (selectedPriority === 1) {
    // P1 urgent: ahead of P2 and P3
    estimatedWaitMin = Math.round(
      ((Math.min(patientsAhead, 2) * dept.avgConsultationMin) / effectiveDoctors) * 1.05
    );
    fifoWaitMin = Math.round((patientsAhead * dept.avgConsultationMin) / effectiveDoctors);
  } else if (selectedPriority === 2) {
    // P2 scheduled: priority boost +5, standard scheduling
    estimatedWaitMin = Math.round(
      ((patientsAhead * dept.avgConsultationMin) / effectiveDoctors) * 0.85
    );
    fifoWaitMin = Math.round((patientsAhead * dept.avgConsultationMin) / effectiveDoctors);
  } else {
    // P3 routine: aging fairness applies
    estimatedWaitMin = Math.round(
      ((patientsAhead * dept.avgConsultationMin) / effectiveDoctors) * 1.1
    );
    fifoWaitMin = Math.round((patientsAhead * dept.avgConsultationMin) / effectiveDoctors);
  }

  const timeSaved = Math.max(0, fifoWaitMin - estimatedWaitMin);

  return (
    <section id="wait-estimator" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <Calculator className="h-3.5 w-3.5" />
            <span>Interactive Queue Simulator</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Estimate Your Wait Time in Real-Time
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Configure department, triage severity, and current hospital load to test MediQueue&apos;s
            dynamic scheduling engine and see how much time our algorithm saves you.
          </p>
        </div>

        {/* Calculator Grid */}
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            {/* 1. Department Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                1. Select Hospital Department
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.keys(DEPARTMENTS).map((dName) => {
                  const isSelected = selectedDept === dName;
                  return (
                    <button
                      key={dName}
                      type="button"
                      onClick={() => setSelectedDept(dName)}
                      className={`text-left p-3 rounded-xl border text-xs transition-all ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/80 font-bold text-blue-900 shadow-xs"
                          : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span className="block truncate">{dName}</span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        ~{DEPARTMENTS[dName].avgConsultationMin}m / patient
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Urgency Triage Level */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                2. Select Clinical Triage Urgency Level
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRIORITIES.map((p) => {
                  const isSelected = selectedPriority === p.level;
                  return (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => setSelectedPriority(p.level)}
                      className={`text-left p-3 rounded-xl border text-xs transition-all ${
                        isSelected
                          ? `${p.color} ring-2 ring-blue-500 shadow-xs`
                          : "border-slate-200 bg-slate-50/40 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{p.name}</span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                          {p.code}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-1 leading-snug">
                        {p.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Slider: Patients Ahead */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  3. Queue Depth (Patients Ahead in Department)
                </label>
                <span className="text-sm font-bold font-mono text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  {patientsAhead} patients ahead
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                value={patientsAhead}
                onChange={(e) => setPatientsAhead(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>1 (Fast)</span>
                <span>5 (Normal)</span>
                <span>10 (Busy)</span>
                <span>15 (Peak Rush)</span>
              </div>
            </div>

            {/* 4. Shift / Time of day */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Hospital Shift:
              </span>
              <div className="flex items-center gap-1.5">
                {(["morning", "afternoon", "evening"] as const).map((shift) => (
                  <button
                    key={shift}
                    type="button"
                    onClick={() => setShiftTime(shift)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                      shiftTime === shift
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {shift}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Calculated Results Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/20 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  MediQueue Prediction
                </span>
                <h3 className="text-lg font-bold text-white">{dept.name}</h3>
              </div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                {priorityInfo.code} Triage
              </span>
            </div>

            {/* Wait time big highlight */}
            <div className="text-center py-4 bg-white/10 rounded-xl backdrop-blur-xs border border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-100 block">
                Estimated Wait Time
              </span>
              <div className="text-5xl font-extrabold font-mono tracking-tight my-2">
                {selectedPriority === 0 ? "Immediate" : `~${estimatedWaitMin} mins`}
              </div>
              <p className="text-xs text-blue-100">
                {selectedPriority === 0
                  ? "STAT Emergency — Direct preemption to trauma bay"
                  : `Expected consultation slot in approx. ${estimatedWaitMin} to ${estimatedWaitMin + 4} minutes`}
              </p>
            </div>

            {/* Savings vs Traditional FIFO */}
            <div className="bg-white/10 rounded-xl p-4 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-100">Traditional FIFO Wait:</span>
                <span className="font-mono font-bold line-through text-red-200">
                  ~{fifoWaitMin} mins
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-100">MediQueue Smart Wait:</span>
                <span className="font-mono font-bold text-emerald-300">
                  ~{estimatedWaitMin} mins
                </span>
              </div>
              <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs font-bold text-emerald-300">
                <span className="flex items-center gap-1">
                  <TrendingDown className="h-4 w-4" />
                  Time Saved:
                </span>
                <span className="font-mono text-sm">~{timeSaved} mins faster</span>
              </div>
            </div>

            {/* Mathematical Engine Breakdown */}
            <div className="text-xs text-blue-100/90 space-y-1.5 pt-1">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Computed Dispatch Score:</span>
              </div>
              <div className="bg-black/20 rounded-lg p-2.5 font-mono text-[11px] text-blue-100">
                Score = 100 * (4 - {selectedPriority}) + (2.05 * t_wait)
                <br />
                Base Priority Term = <span className="text-amber-300 font-bold">{priorityInfo.scoreBase} pts</span>
              </div>
            </div>

            {/* Direct Action Button */}
            <div className="pt-2">
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-blue-900 font-bold py-3.5 px-4 text-sm shadow-md transition-all hover:bg-blue-50 active:scale-95"
              >
                <span>Join Live Hospital Queue</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
