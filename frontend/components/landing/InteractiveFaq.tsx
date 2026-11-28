"use client";

import * as React from "react";
import { HelpCircle, ChevronDown, ChevronUp, Search } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
  category: "triage" | "technical" | "clinical";
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does MediQueue prevent queue jumping while still prioritizing emergencies?",
    answer:
      "MediQueue uses an objective clinical scoring formula: Score = 100 * (4 - Priority) + (AgingRate * WaitMinutes). Emergency cases (P0) enter with an immediate base score of 400 points, directing them ahead of routine walk-ins (P3, base score 100). Queue order is recalculable deterministically by algorithms rather than front-desk discretion, eliminating human bias.",
    category: "triage",
  },
  {
    question: "What happens if urgent patients keep arriving? Won't routine patients wait forever?",
    answer:
      "This is known as the starvation problem. MediQueue mathematically proves zero starvation: routine walk-in patients (P3) accumulate aging points at a calibrated rate of λ_age = 2.05 points/minute. At exactly t* = 97.56 minutes, an unserved routine patient reaches 300 points, mathematically surpassing newly arrived urgent cases (P1). Starvation is mathematically bounded and impossible.",
    category: "technical",
  },
  {
    question: "Can patients track their live position and wait time from their smartphone?",
    answer:
      "Yes! Upon check-in or appointment confirmation, the patient receives a digital token (e.g. CARD-104) and a live tracking link. The portal displays their exact position ahead, a real-time countdown timer, consultation room number, and physician name. Patients can wait at the hospital cafeteria or outside until called via SMS notification.",
    category: "clinical",
  },
  {
    question: "How does the system handle patients who leave or do not show up when called?",
    answer:
      "MediQueue implements an automated 'no-show reaper' background service. When a doctor calls a token, a 5-minute countdown starts. If the patient does not enter the consultation room within 5 minutes, their token is marked as 'no_show', and the doctor is automatically reassigned the next patient, preserving a 71.1% high clinical shift throughput.",
    category: "technical",
  },
  {
    question: "Is clinical patient data and medical history secure and HIPAA-compliant?",
    answer:
      "Absolutely. All electronic health records, diagnostic lab reports, and consultation notes are strictly governed by role-based access control (RBAC). Passwords are encrypted with bcrypt-12, sessions use tamper-proof signed JWTs, and every file download and visit query produces an immutable HIPAA audit trail logging user ID, IP address, and timestamp.",
    category: "clinical",
  },
  {
    question: "How do hospital administrators balance workload across multiple doctors?",
    answer:
      "The admin dashboard provides live telemetry including Gini fairness coefficients, queue wait distributions, and doctor utilization rates. Administrators can dynamically re-route non-emergency patients to underutilized consulting rooms or summon on-call specialists when department load crosses thresholds.",
    category: "triage",
  },
];

export function InteractiveFaq() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredFaqs = FAQ_ITEMS.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything You Need to Know
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Learn more about the clinical triage logic, anti-starvation mathematical proofs, and patient
            workflows powering MediQueue.
          </p>
        </div>

        {/* Live Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search questions (e.g., 'anti-starvation', 'emergency', 'security')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-xs"
          />
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  className="flex w-full items-center justify-between p-4 sm:p-5 text-left text-xs sm:text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors"
                >
                  <span className="pr-4">{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-blue-600" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-200/80 bg-white p-4 sm:p-5 text-xs sm:text-sm leading-relaxed text-slate-600 animate-fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}

          {filteredFaqs.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-500">
              No matching questions found for &quot;{searchQuery}&quot;.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
