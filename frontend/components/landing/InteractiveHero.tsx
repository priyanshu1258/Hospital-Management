"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Shield,
  Activity,
  Search,
  Bell,
  CheckCircle2,
  Stethoscope,
  Building,
  User,
  Sparkles,
  Volume2,
  RotateCcw,
  Play,
  Pause,
} from "lucide-react";
import { PriorityBadge } from "@/components/queue/PriorityBadge";
import { StatusBadge } from "@/components/queue/StatusBadge";

interface TokenState {
  code: string;
  department: string;
  doctor: string;
  room: string;
  priority: 0 | 1 | 2 | 3;
  priorityLabel: string;
  position: number;
  initialMinutes: number;
  secondsRemaining: number;
  status: "waiting" | "called" | "in_consult";
}

const PRESET_TOKENS: Record<string, TokenState> = {
  "CARD-104": {
    code: "CARD-104",
    department: "Cardiology",
    doctor: "Dr. A. Sharma",
    room: "Room 3B",
    priority: 3,
    priorityLabel: "P3 Routine Walk-in",
    position: 2,
    initialMinutes: 14,
    secondsRemaining: 14 * 60 + 20,
    status: "waiting",
  },
  "EMRG-002": {
    code: "EMRG-002",
    department: "Emergency & Trauma",
    doctor: "Dr. R. Mehta (Triage)",
    room: "Trauma Bay 1",
    priority: 0,
    priorityLabel: "P0 STAT Emergency",
    position: 0,
    initialMinutes: 1,
    secondsRemaining: 60,
    status: "called",
  },
  "PED-045": {
    code: "PED-045",
    department: "Pediatrics",
    doctor: "Dr. N. Patel",
    room: "Room 102",
    priority: 2,
    priorityLabel: "P2 Scheduled Slot",
    position: 1,
    initialMinutes: 8,
    secondsRemaining: 8 * 60 + 45,
    status: "waiting",
  },
};

interface InteractiveHeroProps {
  onOpenDemoModal: () => void;
}

export function InteractiveHero({ onOpenDemoModal }: InteractiveHeroProps) {
  const [selectedTokenKey, setSelectedTokenKey] = React.useState<string>("CARD-104");
  const [currentToken, setCurrentToken] = React.useState<TokenState>(PRESET_TOKENS["CARD-104"]);
  const [isTimerRunning, setIsTimerRunning] = React.useState(true);
  const [callAlert, setCallAlert] = React.useState<string | null>(null);

  // Timer countdown
  React.useEffect(() => {
    if (!isTimerRunning || currentToken.secondsRemaining <= 0 || currentToken.status !== "waiting") {
      return;
    }
    const interval = setInterval(() => {
      setCurrentToken((prev) => ({
        ...prev,
        secondsRemaining: Math.max(0, prev.secondsRemaining - 1),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, currentToken.secondsRemaining, currentToken.status]);

  const selectTokenPreset = (key: string) => {
    setSelectedTokenKey(key);
    setCurrentToken({ ...PRESET_TOKENS[key] });
    setCallAlert(null);
  };

  const handleSimulateDoctorCall = () => {
    if (currentToken.status === "waiting") {
      if (currentToken.position > 1) {
        // Advance queue position
        setCurrentToken((prev) => ({
          ...prev,
          position: prev.position - 1,
          secondsRemaining: Math.max(60, prev.secondsRemaining - 300),
        }));
        setCallAlert(`Queue advanced! ${currentToken.code} is now #1 in line.`);
      } else {
        // Call patient!
        setCurrentToken((prev) => ({
          ...prev,
          position: 0,
          status: "called",
          secondsRemaining: 0,
        }));
        setCallAlert(`🔔 CHIME: "${currentToken.code} — Please proceed to ${currentToken.room} for ${currentToken.doctor}"`);
      }
    } else if (currentToken.status === "called") {
      // Begin consult
      setCurrentToken((prev) => ({
        ...prev,
        status: "in_consult",
      }));
      setCallAlert(`Consultation started with ${currentToken.doctor} in ${currentToken.room}.`);
    } else {
      // Reset
      selectTokenPreset(selectedTokenKey);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}m ${String(remainder).padStart(2, "0")}s`;
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 py-16 sm:py-24 border-b border-slate-200">
      {/* Background radial gradient glow */}
      <div className="absolute top-0 left-1/2 -z-10 -translate-x-1/2 blur-3xl opacity-40 pointer-events-none">
        <div className="h-[450px] w-[900px] bg-gradient-to-tr from-blue-400 via-indigo-300 to-emerald-200" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-sm">
              <Activity className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
              <span>Intelligent Hospital Dispatch & Anti-Starvation Engine</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Skip the wait.
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 bg-clip-text text-transparent">
                Not the care.
              </span>
            </h1>

            <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
              MediQueue eliminates chaotic waiting rooms with dynamic priority scoring,
              mathematically guaranteed aging fairness, and real-time live token tracking
              for patients, doctors, and administrators.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/30 active:scale-95"
              >
                <span>Launch Clinical App</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={onOpenDemoModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm font-semibold text-amber-900 transition-all hover:bg-amber-100 hover:border-amber-400 active:scale-95 shadow-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Quick Demo Accounts</span>
              </button>

              <a
                href="#wait-estimator"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400 active:scale-95"
              >
                <span>Test Estimator</span>
              </a>
            </div>

            {/* Key Clinical Proof Metrics */}
            <div className="pt-4 grid grid-cols-3 gap-3 border-t border-slate-200/80 text-left">
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-blue-600">67%</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Emergency Acceleration</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600">0.00%</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Patient Starvation</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-600">64.6%</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Faster Median Access</div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Live Token Tracker Preview */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xl shadow-slate-200/50 backdrop-blur-sm">
              {/* Card top banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Interactive Live Token Tracker
                    </h3>
                    <p className="text-[10px] text-slate-500">Simulate real-time hospital queue progression</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-semibold text-emerald-700">Real-Time Polling</span>
                </div>
              </div>

              {/* Sample Token Selectors */}
              <div className="mt-4">
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5 uppercase tracking-wider">
                  Select A Demo Patient Token to Track:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.keys(PRESET_TOKENS).map((key) => {
                    const t = PRESET_TOKENS[key];
                    const isSelected = selectedTokenKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => selectTokenPreset(key)}
                        className={`text-left p-2 rounded-lg border text-xs transition-all ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/70 text-blue-900 shadow-sm"
                            : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <span className="font-bold block font-mono">{t.code}</span>
                        <span className="text-[10px] text-slate-500 block truncate">{t.department}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Token Ticket Display */}
              <div className="mt-4 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 p-4">
                {/* Header info */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-slate-500" />
                    <span className="font-bold text-sm text-slate-800">{currentToken.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={currentToken.priority} />
                    <StatusBadge status={currentToken.status} />
                  </div>
                </div>

                {/* Big Token Number & Position */}
                <div className="py-4 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    Assigned Queue Number
                  </span>
                  <div className="text-4xl sm:text-5xl font-extrabold text-blue-600 font-mono tracking-tight my-1">
                    {currentToken.code}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>{currentToken.doctor}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-blue-700 font-medium">{currentToken.room}</span>
                  </div>
                </div>

                {/* Live Countdown & Position Tracker */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200/60 text-center">
                  <div className="bg-white rounded-lg p-2.5 border border-slate-200/80 shadow-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Queue Position</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">
                      {currentToken.status === "in_consult"
                        ? "Currently Consulting"
                        : currentToken.position === 0
                        ? "Next In Line!"
                        : `${currentToken.position} ahead`}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase font-bold text-slate-500">
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span>Estimated Wait</span>
                    </div>
                    <span className="text-lg font-bold font-mono text-emerald-600">
                      {currentToken.status === "in_consult"
                        ? "In Progress"
                        : currentToken.status === "called"
                        ? "Report to Room!"
                        : formatTimer(currentToken.secondsRemaining)}
                    </span>
                  </div>
                </div>

                {/* 4-Step Clinical Progress Bar */}
                <div className="mt-4 pt-3 border-t border-slate-200/60">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-2">
                    <span className={currentToken.status !== undefined ? "text-blue-600" : ""}>1. Registered</span>
                    <span className={currentToken.status !== "in_consult" ? "text-blue-600" : "text-emerald-600"}>
                      2. In Queue
                    </span>
                    <span className={currentToken.status === "called" || currentToken.status === "in_consult" ? "text-blue-600" : ""}>
                      3. Doctor Call
                    </span>
                    <span className={currentToken.status === "in_consult" ? "text-purple-600" : ""}>
                      4. In Consult
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        currentToken.status === "in_consult"
                          ? "w-full bg-purple-600"
                          : currentToken.status === "called"
                          ? "w-3/4 bg-blue-600"
                          : currentToken.position === 1
                          ? "w-1/2 bg-blue-500"
                          : "w-1/4 bg-blue-400"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Alert Banner if Called */}
              {callAlert && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800 animate-fade-in">
                  <Volume2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span className="font-semibold">{callAlert}</span>
                </div>
              )}

              {/* Interactive Simulation Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSimulateDoctorCall}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 text-xs shadow-sm transition-all active:scale-95"
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>
                    {currentToken.status === "waiting"
                      ? "Simulate Doctor Calling Next Patient"
                      : currentToken.status === "called"
                      ? "Simulate Entering Consultation Room"
                      : "Reset Token Simulation"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => selectTokenPreset(selectedTokenKey)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 py-2.5 px-3 text-xs transition-colors"
                  title="Reset to initial token state"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
