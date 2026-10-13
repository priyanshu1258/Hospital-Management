"use client";

import * as React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import {
  LayoutDashboard,
  UserCheck,
  Building2,
  ListOrdered,
  BarChart3,
} from "lucide-react";

const adminNavItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Doctors",
    href: "/admin/doctors",
    icon: <UserCheck className="h-4 w-4" />,
  },
  {
    label: "Departments",
    href: "/admin/departments",
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: "Queue Control",
    href: "/admin/queue",
    icon: <ListOrdered className="h-4 w-4" />,
  },
  {
    label: "Analytics & AI",
    href: "/admin/analytics",
    icon: <BarChart3 className="h-4 w-4" />,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        items={adminNavItems}
        title="MediQueue"
        roleBadge="Administrator"
      />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Topbar
          pageTitle="Administrative Console"
          userName="Chief Administrator"
          userRole="admin"
          userEmail="admin@hospital.test"
          navItems={adminNavItems}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
