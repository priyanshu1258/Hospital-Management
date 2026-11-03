"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, User, Stethoscope, Shield, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import { cn } from "@/lib/utils";

type Role = "patient" | "doctor" | "admin";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = React.useState<Role>("patient");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Doctor-specific fields
  const [specialization, setSpecialization] = React.useState("Cardiology");
  const [registrationNo, setRegistrationNo] = React.useState("MCI-2025-9876");
  const [departmentId, setDepartmentId] = React.useState("CARD");
  const [departments, setDepartments] = React.useState<Array<{ _id: string; name: string; code: string }>>([
    { _id: "CARD", code: "CARD", name: "Cardiology" },
    { _id: "NEUR", code: "NEUR", name: "Neurology" },
    { _id: "ORTH", code: "ORTH", name: "Orthopedics" },
    { _id: "GENM", code: "GENM", name: "General Medicine" },
  ]);

  React.useEffect(() => {
    fetch("/api/departments")
      .then((res) => res.json())
      .then((data) => {
        if (data?.departments && data.departments.length > 0) {
          setDepartments(data.departments);
          if (!data.departments.some((d: any) => d.code === departmentId)) {
            setDepartmentId(data.departments[0].code);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Patient-specific fields
  const [gender, setGender] = React.useState("male");
  const [dob, setDob] = React.useState("1995-05-15");

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role,
      };

      if (role === "patient") {
        payload.dob = dob;
        payload.gender = gender.toLowerCase();
      } else if (role === "doctor") {
        payload.specialization = specialization.trim();
        payload.registrationNo = registrationNo.trim();
        payload.departmentId = departmentId;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed. Please check the form.");
      }

      // Auto sign-in upon successful registration
      const loginRes = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        router.push("/login");
        return;
      }

      // Role-based redirect
      if (role === "admin") {
        router.push("/admin/dashboard");
      } else if (role === "doctor") {
        router.push("/doctor/dashboard");
      } else {
        router.push("/patient/dashboard");
      }
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to complete registration");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">
              Create MediQueue Account
            </h1>
            <p className="text-xs text-slate-500">
              Join the intelligent hospital queue & patient history system
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          {/* Role selector as 3 radio cards */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">
              Select Your Role
            </Label>
            <div className="grid grid-cols-3 gap-3">
              {/* Patient */}
              <div
                onClick={() => setRole("patient")}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 text-center transition-all relative flex flex-col items-center justify-center gap-2",
                  role === "patient"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                )}
              >
                {role === "patient" && (
                  <CheckCircle2 className="h-4 w-4 text-blue-600 absolute top-2 right-2" />
                )}
                <div className={cn("p-2 rounded-lg", role === "patient" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600")}>
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Patient</p>
                  <p className="text-[11px] text-slate-500">OPD & Token</p>
                </div>
              </div>

              {/* Doctor */}
              <div
                onClick={() => setRole("doctor")}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 text-center transition-all relative flex flex-col items-center justify-center gap-2",
                  role === "doctor"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                )}
              >
                {role === "doctor" && (
                  <CheckCircle2 className="h-4 w-4 text-blue-600 absolute top-2 right-2" />
                )}
                <div className={cn("p-2 rounded-lg", role === "doctor" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600")}>
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Doctor</p>
                  <p className="text-[11px] text-slate-500">Consultations</p>
                </div>
              </div>

              {/* Admin */}
              <div
                onClick={() => setRole("admin")}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 text-center transition-all relative flex flex-col items-center justify-center gap-2",
                  role === "admin"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                )}
              >
                {role === "admin" && (
                  <CheckCircle2 className="h-4 w-4 text-blue-600 absolute top-2 right-2" />
                )}
                <div className={cn("p-2 rounded-lg", role === "admin" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600")}>
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Admin</p>
                  <p className="text-[11px] text-slate-500">Operations</p>
                </div>
              </div>
            </div>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder={role === "doctor" ? "Dr. Priya Sharma" : "Ravi Kumar"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@hospital.test"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Doctor-Specific Fields */}
          {role === "doctor" && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="dept">Clinical Department</Label>
                <select
                  id="dept"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                >
                  {departments.map((dept) => (
                    <option key={dept.code || dept._id} value={dept.code || dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="spec">Specialization</Label>
                  <Input
                    id="spec"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Interventional Cardiology"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg">MCI Registration Number</Label>
                  <Input
                    id="reg"
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    placeholder="e.g. MCI-2025-9876"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Patient-Specific Fields */}
          {role === "patient" && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gender">Gender</Label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 shadow-sm"
          >
            {isLoading ? "Creating Account..." : `Register as ${role.toUpperCase()}`}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-blue-600 hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
