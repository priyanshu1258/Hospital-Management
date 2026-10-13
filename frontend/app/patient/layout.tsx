"use client";

import * as React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import {
  LayoutDashboard,
  Clock,
  History,
  FileText,
  Calendar,
} from "lucide-react";

const patientNavItems = [
  {
    label: "Dashboard",
    href: "/patient/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Live Queue",
    href: "/patient/queue",
    icon: <Clock className="h-4 w-4" />,
    badge: "1",
  },
  {
    label: "Visit History",
    href: "/patient/history",
    icon: <History className="h-4 w-4" />,
  },
  {
    label: "Medical Reports",
    href: "/patient/reports",
    icon: <FileText className="h-4 w-4" />,
  },
];

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        items={patientNavItems}
        title="MediQueue"
        roleBadge="Patient"
      />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Topbar
          pageTitle="Patient Portal"
          userName="Ravi Kumar"
          userRole="patient"
          userEmail="patient1@hospital.test"
          navItems={patientNavItems}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
