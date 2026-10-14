"use client";

import * as React from "react";
import { Sparkles, X, Copy, Check, ShieldCheck, User, Stethoscope, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DemoAccount {
  role: string;
  name: string;
  email: string;
  pass: string;
  icon: React.ReactNode;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "Patient",
    name: "Ravi Kumar",
    email: "patient1@hospital.test",
    pass: "Patient@123",
    icon: <User className="h-3 w-3" />,
  },
  {
    role: "Doctor",
    name: "Dr. Sharma (Cardio)",
    email: "cardio@hospital.test",
    pass: "Doctor@123",
    icon: <Stethoscope className="h-3 w-3" />,
  },
  {
    role: "Admin",
    name: "SuperAdmin",
    email: "admin@hospital.test",
    pass: "Admin@123",
    icon: <Shield className="h-3 w-3" />,
  },
];

export function DemoBanner() {
  const [isOpen, setIsOpen] = React.useState(true);
  const [copiedEmail, setCopiedEmail] = React.useState<string | null>(null);

  // Check sessionStorage on mount
  React.useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem("mediqueue_demo_banner_dismissed");
      if (isDismissed === "true") {
        setIsOpen(false);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem("mediqueue_demo_banner_dismissed", "true");
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopy = (email: string, pass: string) => {
    try {
      navigator.clipboard.writeText(`${email} / ${pass}`);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch {
      // Fallback
    }
  };

  if (!isOpen) {
    return (
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-1 flex items-center justify-between text-xs text-amber-800">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          Viva Presentation Demo Mode Active
        </span>
        <button
          onClick={() => setIsOpen(true)}
          className="text-[11px] underline text-amber-900 hover:text-amber-700 font-medium"
        >
          Show Demo Credentials
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white px-4 py-2.5 shadow-sm border-b border-blue-800/50">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        {/* Left Tag */}
        <div className="flex items-center gap-2">
          <span className="flex h-5 items-center gap-1 rounded bg-amber-400 px-1.5 text-[10px] font-bold text-slate-950 uppercase tracking-wider">
            <Sparkles className="h-3 w-3" />
            Viva Demo Mode
          </span>
          <span className="text-slate-300 hidden sm:inline">
            MediQueue pre-loaded evaluation dataset. Switch accounts to test clinical workflows:
          </span>
        </div>

        {/* Center / Right Credentials Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const isCopied = copiedEmail === acc.email;
            return (
              <button
                key={acc.role}
                onClick={() => handleCopy(acc.email, acc.pass)}
                title={`Click to copy: ${acc.email} / ${acc.pass}`}
                className="flex items-center gap-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 px-2 py-1 text-[11px] font-medium text-white transition-all cursor-pointer"
              >
                {acc.icon}
                <span className="text-amber-300 font-semibold">{acc.role}:</span>
                <span className="text-slate-200">{acc.name}</span>
                {isCopied ? (
                  <Check className="h-3 w-3 text-emerald-400 ml-1" />
                ) : (
                  <Copy className="h-2.5 w-2.5 text-slate-400 ml-1 opacity-70" />
                )}
              </button>
            );
          })}

          {/* Dismiss button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDismiss}
            className="h-6 w-6 text-slate-400 hover:text-white hover:bg-white/10 rounded-full ml-1"
            aria-label="Dismiss demo banner"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DemoBanner;
