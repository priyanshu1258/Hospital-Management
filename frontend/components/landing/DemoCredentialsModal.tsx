"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles, X, Copy, Check, Shield, Stethoscope, User, ArrowRight, ExternalLink } from "lucide-react";

interface DemoCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AccountItem {
  role: string;
  name: string;
  email: string;
  pass: string;
  description: string;
  icon: React.ReactNode;
  badgeColor: string;
}

const ACCOUNTS: AccountItem[] = [
  {
    role: "Patient",
    name: "Ravi Kumar",
    email: "patient1@hospital.test",
    pass: "Patient@123",
    description: "Active token in Cardiology, real-time wait countdown, past visit reports and prescription downloads.",
    icon: <User className="h-4 w-4" />,
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
  },
  {
    role: "Doctor",
    name: "Dr. A. Sharma (Cardiology)",
    email: "cardio@hospital.test",
    pass: "Doctor@123",
    description: "Clinical consultation desk, single-click patient call, PA announcement chime, and electronic prescription pad.",
    icon: <Stethoscope className="h-4 w-4" />,
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  {
    role: "Admin",
    name: "SuperAdmin (Operations)",
    email: "admin@hospital.test",
    pass: "Admin@123",
    description: "Hospital telemetry, doctor utilization meters, department load rebalancing, and immutable HIPAA audit trail.",
    icon: <Shield className="h-4 w-4" />,
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
];

export function DemoCredentialsModal({ isOpen, onClose }: DemoCredentialsModalProps) {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const handleCopy = (email: string, pass: string, key: string) => {
    try {
      navigator.clipboard.writeText(`${email} / ${pass}`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Viva Presentation Demo Credentials
              </h3>
              <p className="text-xs text-slate-500">
                Pre-configured test accounts ready for instant clinical evaluation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Account Cards */}
        <div className="space-y-3.5 my-5">
          {ACCOUNTS.map((acc) => {
            const isCopied = copiedKey === acc.role;
            return (
              <div
                key={acc.role}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-all hover:bg-white hover:border-slate-300 hover:shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${acc.badgeColor}`}>
                      {acc.icon}
                      {acc.role}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">{acc.name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.email, acc.pass, acc.role)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                      title="Copy email and password"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-slate-500" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <Link
                      href="/login"
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 text-xs font-semibold transition-colors"
                    >
                      <span>Sign In</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                  {acc.description}
                </p>

                <div className="mt-2 pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Email: <strong className="text-slate-800 font-normal">{acc.email}</strong></span>
                  <span>Pass: <strong className="text-slate-800 font-normal">{acc.pass}</strong></span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Tip: Click &quot;Sign In&quot; to test that role immediately</span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-slate-700 hover:text-slate-900"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
