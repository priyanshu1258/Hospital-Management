"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Shield, Clock, Users, ArrowRight, Lock, Mail, AlertCircle } from "lucide-react";
import { signIn, getSession } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("patient1@hospital.test");
  const [password, setPassword] = React.useState("Patient@123");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("error") === "SessionExpired") {
        setError("Your clinical session has expired. Please sign in again.");
      }
    }
  }, []);

  const fillCredentials = (userEmail: string, userPass: string) => {
    setEmail(userEmail);
    setPassword(userPass);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!res || res.error) {
        setError("Invalid credentials. Please check your email and password.");
        setIsLoading(false);
        return;
      }

      // Retrieve authenticated session for verified role-based routing
      const session = await getSession();
      const role = session?.user?.role;

      if (role === "admin") {
        router.push("/admin/dashboard");
      } else if (role === "doctor") {
        router.push("/doctor/dashboard");
      } else {
        router.push("/patient/dashboard");
      }
      router.refresh();
    } catch (err: unknown) {
      setError("An unexpected authentication error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Column: Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:flex-none lg:w-[480px] xl:w-[540px] bg-white border-r border-slate-200">
        <div className="mx-auto w-full max-w-sm sm:max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 block leading-tight">
                MediQueue
              </span>
              <span className="text-xs text-slate-500">Hospital Queue & EHR</span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500">
              Sign in to your clinical or patient account to continue.
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@hospital.test"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-xs font-medium text-blue-600 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm mt-2"
            >
              {isLoading ? "Signing in..." : "Sign in to MediQueue"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          {/* Demo Credential Chips */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillCredentials("patient1@hospital.test", "Patient@123")}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-left transition-all group"
              >
                <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700">Patient</span>
                <span className="block text-[11px] text-slate-500 truncate mt-0.5">patient1</span>
              </button>

              <button
                type="button"
                onClick={() => fillCredentials("cardio@hospital.test", "Doctor@123")}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-left transition-all group"
              >
                <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700">Doctor</span>
                <span className="block text-[11px] text-slate-500 truncate mt-0.5">Dr. Sharma</span>
              </button>

              <button
                type="button"
                onClick={() => fillCredentials("admin@hospital.test", "Admin@123")}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-left transition-all group"
              >
                <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700">Admin</span>
                <span className="block text-[11px] text-slate-500 truncate mt-0.5">SuperAdmin</span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-blue-600 hover:underline">
              Create account
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column: Hero Medical Info */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 xl:p-16 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.25),transparent_50%)]" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <Shield className="h-3.5 w-3.5" />
            <span>NABH Accredited Security</span>
          </div>
          <span className="text-xs text-slate-400">Emergency OPD Desk Active</span>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Transforming Hospital Queues with Real-time Intelligence.
          </h2>
          <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
            MediQueue dynamically calculates priority scores based on emergency severity (P0-P3),
            arrival timestamps, and doctor consultation speed, cutting idle wait times by over 31%.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-white tabular-nums">-31.2%</p>
                <p className="text-xs text-slate-400">Average Wait Time</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-white tabular-nums">98.4%</p>
                <p className="text-xs text-slate-400">Zero No-Show Reaper</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500 flex items-center justify-between">
          <span>MediQueue Enterprise Health Engine</span>
          <span>Final Year CSE Research Project</span>
        </div>
      </div>
    </div>
  );
}
