"use client";

import * as React from "react";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { InteractiveHero } from "@/components/landing/InteractiveHero";
import { WaitTimeCalculator } from "@/components/landing/WaitTimeCalculator";
import { AntiStarvationPlayground } from "@/components/landing/AntiStarvationPlayground";
import { RolePlayground } from "@/components/landing/RolePlayground";
import { DepartmentDirectory } from "@/components/landing/DepartmentDirectory";
import { Activity, ArrowUp, Heart } from "lucide-react";

export default function HomePage() {
  const [selectedDeptName, setSelectedDeptName] = React.useState<string>("Cardiology");
  const [showBackToTop, setShowBackToTop] = React.useState(false);

  // Monitor scroll for back-to-top button
  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSelectDepartment = (deptName: string) => {
    setSelectedDeptName(deptName);
    const calculatorElement = document.getElementById("wait-estimator");
    if (calculatorElement) {
      calculatorElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* 1. Sticky Navigation Bar */}
      <Navbar />

      {/* 2. Hero Section with Live Token Tracker Simulator */}
      <InteractiveHero />

      {/* 3. Interactive Triage & Wait Time Calculator */}
      <WaitTimeCalculator selectedDeptName={selectedDeptName} />

      {/* 4. Interactive Anti-Starvation & Dynamic Aging Simulator */}
      <AntiStarvationPlayground />

      {/* 5. Multi-Role Clinical Workflows Showcase (Patient, Doctor, Admin) */}
      <RolePlayground />

      {/* 6. Hospital Department Directory & Live Doctor Availability */}
      <DepartmentDirectory onSelectDepartment={handleSelectDepartment} />

      {/* 7. Call to Action Banner */}
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-xs border border-white/20">
            <Activity className="h-3.5 w-3.5 text-blue-200" />
            <span>Ready for Clinical Deployment</span>
          </div>
          <h2 className="text-3xl font-extrabold sm:text-4xl tracking-tight">
            Transform Your Hospital Waiting Experience Today
          </h2>
          <p className="text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-2xl mx-auto">
            Experience shorter queues, happier patients, and maximum clinical throughput with
            MediQueue&apos;s intelligent queue scheduling and EHR platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-blue-900 shadow-lg hover:bg-blue-50 transition-all active:scale-95"
            >
              Get Started for Free
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="border-t border-slate-200 bg-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 text-xs">
            {/* Col 1: Brand */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
                  <Activity className="h-4 w-4" />
                </div>
                <span className="text-lg font-bold text-slate-900">MediQueue</span>
              </div>
              <p className="text-slate-500 leading-relaxed max-w-sm">
                Intelligent hospital queue scheduling and Electronic Health Records management system
                engineered for zero patient starvation and rapid emergency dispatch.
              </p>
              <div className="pt-1 flex items-center gap-2 text-[11px] text-slate-400">
                <span>Final Year CSE Capstone Project</span>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div className="space-y-2.5">
              <span className="font-bold uppercase tracking-wider text-slate-900">Interactive Tools</span>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#wait-estimator" className="hover:text-blue-600">Wait Time Estimator</a></li>
                <li><a href="#anti-starvation" className="hover:text-blue-600">Anti-Starvation Sim</a></li>
                <li><a href="#role-portals" className="hover:text-blue-600">Role Portals (Patient/Doc/Admin)</a></li>
              </ul>
            </div>

            {/* Col 3: Clinical System */}
            <div className="space-y-2.5">
              <span className="font-bold uppercase tracking-wider text-slate-900">Clinical System</span>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#departments" className="hover:text-blue-600">Department Directory</a></li>
              </ul>
            </div>

            {/* Col 4: Tech Stack */}
            <div className="space-y-2.5">
              <span className="font-bold uppercase tracking-wider text-slate-900">Built With</span>
              <ul className="space-y-1.5 text-slate-500 font-mono text-[11px]">
                <li>Next.js 16 (App Router)</li>
                <li>TypeScript & Tailwind CSS v4</li>
                <li>MongoDB & Mongoose ODM</li>
                <li>SimPy 4.1 Discrete Simulator</li>
                <li>NextAuth v5 (RBAC)</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
            <p>© {new Date().getFullYear()} MediQueue. All rights reserved.</p>
            <p className="flex items-center gap-1">
              <span>Designed with clinical care & mathematical precision</span>
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500 inline" />
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button (Bottom Right) */}
      {showBackToTop && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 shadow-md hover:bg-slate-50 hover:text-slate-900 transition-all"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
