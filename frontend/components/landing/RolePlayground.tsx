"use client";

import * as React from "react";
import Link from "next/link";
import {
  User,
  Stethoscope,
  Shield,
  ArrowRight,
  Sparkles,
  QrCode,
  FileText,
  Bell,
  CheckCircle2,
  Users,
  Activity,
  BarChart3,
  PhoneCall,
  Sliders,
  Check,
  Copy,
} from "lucide-react";

export function RolePlayground() {
  const [activeRole, setActiveRole] = React.useState<"patient" | "doctor" | "admin">("patient");
  const [copiedRole, setCopiedRole] = React.useState<string | null>(null);

  // Interactive micro-states for each role preview:
  // Patient preview states
  const [smsAlertsEnabled, setSmsAlertsEnabled] = React.useState(true);
  const [simulatedDownload, setSimulatedDownload] = React.useState(false);

  // Doctor preview states
  const [doctorPatientStatus, setDoctorPatientStatus] = React.useState<"waiting" | "calling" | "in_consult">("waiting");
  const [doctorTriageLevel, setDoctorTriageLevel] = React.useState<string>("P2");

  // Admin preview states
  const [rebalanced, setRebalanced] = React.useState(false);

  const handleCopyCredentials = (email: string, pass: string, roleKey: string) => {
    try {
      navigator.clipboard.writeText(`${email} / ${pass}`);
      setCopiedRole(roleKey);
      setTimeout(() => setCopiedRole(null), 2000);
    } catch {
      // Ignore clipboard fallback
    }
  };

  return (
    <section id="role-portals" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <Users className="h-3.5 w-3.5" />
            <span>Multi-Role Clinical Workflows</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Experience MediQueue by Role
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Explore dedicated workflows engineered specifically for patients, clinicians, and hospital
            administrators with full role-based access control (RBAC).
          </p>

          {/* Interactive Role Switcher Tabs */}
          <div className="flex justify-center pt-4">
            <div className="inline-flex rounded-xl bg-slate-200/80 p-1.5 gap-1.5 shadow-inner">
              <button
                type="button"
                onClick={() => setActiveRole("patient")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  activeRole === "patient"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <User className="h-4 w-4" />
                <span>Patient Portal</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRole("doctor")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  activeRole === "doctor"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Stethoscope className="h-4 w-4" />
                <span>Doctor Suite</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRole("admin")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  activeRole === "admin"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>Hospital Admin</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Role Content */}
        <div className="mx-auto max-w-5xl">
          {/* 1. PATIENT PORTAL PREVIEW */}
          {activeRole === "patient" && (
            <div className="grid gap-8 lg:grid-cols-12 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-md animate-fade-in">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
                  <User className="h-3.5 w-3.5" />
                  <span>Role: Verified Patient</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  Track Your Queue From Anywhere
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  No more standing in crowded waiting rooms. Patients receive real-time queue position
                  updates, live countdowns, automated SMS notifications when it&apos;s time to enter, and
                  secure digital access to prescriptions and diagnostic reports.
                </p>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Real-time position countdown and arrival reminders</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>HIPAA-secure chronological visit history and lab PDFs</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Instant queue token registration without paperwork</span>
                  </div>
                </div>

                {/* Login button & copy demo info */}
                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 text-xs shadow-sm transition-all"
                  >
                    <span>Login as Patient</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyCredentials("patient1@hospital.test", "Patient@123", "patient")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2.5 text-xs font-semibold shadow-xs transition-all"
                  >
                    {copiedRole === "patient" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Credentials Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span>Copy Demo Login</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Interactive Patient Mock UI */}
              <div className="lg:col-span-6 bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-xs font-bold text-slate-800">Ravi Kumar (Patient ID #4920)</span>
                    <span className="text-[10px] text-slate-500 block">Active Visit — Cardiology OPD</span>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                    Active Token
                  </span>
                </div>

                {/* Simulated Digital Token Card */}
                <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xs text-center space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-blue-600">Cardiology Dept</span>
                    <span className="font-mono">#CARD-104</span>
                  </div>
                  <div className="text-3xl font-extrabold text-blue-600 font-mono">2 Ahead</div>
                  <p className="text-xs text-slate-600">Estimated wait: ~12 minutes (Room 3B)</p>

                  <div className="pt-2 flex items-center justify-center gap-4 text-xs">
                    {/* Interactive SMS Toggle */}
                    <button
                      type="button"
                      onClick={() => setSmsAlertsEnabled(!smsAlertsEnabled)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                        smsAlertsEnabled
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Bell className="h-3 w-3" />
                      <span>SMS Alerts: {smsAlertsEnabled ? "ON" : "OFF"}</span>
                    </button>

                    {/* Interactive Prescription PDF Download */}
                    <button
                      type="button"
                      onClick={() => {
                        setSimulatedDownload(true);
                        setTimeout(() => setSimulatedDownload(false), 2000);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
                    >
                      <FileText className="h-3 w-3" />
                      <span>{simulatedDownload ? "Downloaded!" : "Past Rx PDF"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. DOCTOR SUITE PREVIEW */}
          {activeRole === "doctor" && (
            <div className="grid gap-8 lg:grid-cols-12 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-md animate-fade-in">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>Role: Attending Physician</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  Streamlined Clinical Consultation
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Clinicians get a distraction-free consultation cockpit. Dispatch next patients with a
                  single click, adjust triage urgency with instant queue re-scoring, record diagnosis,
                  and issue digital prescriptions directly into patient records.
                </p>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Single-click patient call with automatic PA chime trigger</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Instant triage level override (escalate routine walk-ins)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Automatic 5-minute no-show reaper protects doctor throughput</span>
                  </div>
                </div>

                {/* Login button & copy demo info */}
                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 text-xs shadow-sm transition-all"
                  >
                    <span>Login as Doctor</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyCredentials("cardio@hospital.test", "Doctor@123", "doctor")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2.5 text-xs font-semibold shadow-xs transition-all"
                  >
                    {copiedRole === "doctor" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Credentials Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span>Copy Demo Login</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Interactive Doctor Mock UI */}
              <div className="lg:col-span-6 bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-xs font-bold text-slate-800">Dr. Sharma, MD (Cardiology)</span>
                    <span className="text-[10px] text-slate-500 block">Room 3B — 3 Patients Waiting</span>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                    Shift Active
                  </span>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Patient: Ravi Kumar</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        doctorPatientStatus === "in_consult"
                          ? "bg-purple-100 text-purple-800"
                          : doctorPatientStatus === "calling"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {doctorPatientStatus === "in_consult"
                        ? "IN CONSULTATION"
                        : doctorPatientStatus === "calling"
                        ? "CALLING TO ROOM..."
                        : "NEXT IN QUEUE"}
                    </span>
                  </div>

                  {/* Interactive Call Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (doctorPatientStatus === "waiting") {
                          setDoctorPatientStatus("calling");
                        } else if (doctorPatientStatus === "calling") {
                          setDoctorPatientStatus("in_consult");
                        } else {
                          setDoctorPatientStatus("waiting");
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 text-xs transition-all shadow-xs active:scale-95"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>
                        {doctorPatientStatus === "waiting"
                          ? "Call Next Patient to Room"
                          : doctorPatientStatus === "calling"
                          ? "Begin Consultation"
                          : "Complete & Call Next Patient"}
                      </span>
                    </button>
                  </div>

                  {/* Triage Level Override */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Triage Urgency:</span>
                    <div className="flex gap-1">
                      {["P1", "P2", "P3"].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setDoctorTriageLevel(lvl)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                            doctorTriageLevel === lvl
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. ADMIN PORTAL PREVIEW */}
          {activeRole === "admin" && (
            <div className="grid gap-8 lg:grid-cols-12 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-md animate-fade-in">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Role: Hospital Administrator</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  Real-Time Clinical Telemetry & Control
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hospital directors and administrators gain bird&apos;s-eye operational visibility. Monitor
                  inter-department wait times, track doctor shift utilization (target ~71%), prevent
                  bottlenecks, and audit every clinical action with HIPAA-compliant logging.
                </p>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Real-time KPI telemetry across all 6 clinical departments</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Gini Fairness Index monitoring (equity vs priority balance)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Automated load rebalancing across parallel consulting suites</span>
                  </div>
                </div>

                {/* Login button & copy demo info */}
                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 text-xs shadow-sm transition-all"
                  >
                    <span>Login as Administrator</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyCredentials("admin@hospital.test", "Admin@123", "admin")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2.5 text-xs font-semibold shadow-xs transition-all"
                  >
                    {copiedRole === "admin" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Credentials Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span>Copy Demo Login</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Interactive Admin Mock UI */}
              <div className="lg:col-span-6 bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-xs font-bold text-slate-800">Hospital Operations Center</span>
                    <span className="text-[10px] text-slate-500 block">12 Active Doctors • 28 Patients</span>
                  </div>
                  <span className="rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 text-[10px] font-bold">
                    All Systems Operational
                  </span>
                </div>

                {/* Mini KPI Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Avg Wait Time</span>
                    <span className="text-lg font-black font-mono text-blue-600">3.38 mins</span>
                    <span className="text-[10px] text-emerald-600 block">Optimal Throughput</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Doctor Utilization</span>
                    <span className="text-lg font-black font-mono text-indigo-600">71.13%</span>
                    <span className="text-[10px] text-slate-500 block">Target: 70 - 75%</span>
                  </div>
                </div>

                {/* Interactive Rebalance Action */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">Department Workload Balance</span>
                    <span className="text-[10px] font-semibold text-emerald-600">
                      {rebalanced ? "Load Distributed" : "Optimal"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRebalanced(true);
                      setTimeout(() => setRebalanced(false), 2500);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold py-2 text-xs border border-indigo-200 transition-all"
                  >
                    <Sliders className="h-3 w-3" />
                    <span>{rebalanced ? "Departments Auto-Balanced!" : "Simulate Department Rebalance"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
