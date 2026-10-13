"use client";

import * as React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import {
  LayoutDashboard,
  Users,
  Clock,
  ClipboardList,
} from "lucide-react";

const doctorNavItems = [
  {
    label: "Dashboard",
    href: "/doctor/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Live Queue",
    href: "/doctor/queue",
    icon: <Clock className="h-4 w-4" />,
    badge: "5",
  },
  {
    label: "Patient Records",
    href: "/doctor/patient/HSP-2025-000123",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Consultation",
    href: "/doctor/consultation/V-2025-0098",
    icon: <ClipboardList className="h-4 w-4" />,
  },
];

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        items={doctorNavItems}
        title="MediQueue"
        roleBadge="Doctor"
      />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Topbar
          pageTitle="Clinical Station — Dr. Sharma"
          userName="Dr. Sharma"
          userRole="doctor"
          userEmail="cardio@hospital.test"
          navItems={doctorNavItems}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
