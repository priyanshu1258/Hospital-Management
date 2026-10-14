"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Hospital } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Global Application Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 mb-6">
        <AlertTriangle className="h-8 w-8" />
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        System Interruption
      </h1>
      <p className="mt-2 text-sm text-slate-500 max-w-md">
        MediQueue encountered an unexpected issue while processing your request. Patient data integrity remains protected.
      </p>

      {error.message && (
        <div className="mt-4 max-w-md rounded-lg border border-slate-200 bg-white p-3 text-xs font-mono text-slate-600 text-left">
          {error.message}
        </div>
      )}

      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" onClick={() => reset()} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
        <Button asChild className="gap-2 bg-blue-600 hover:bg-blue-700">
          <Link href="/">
            <Hospital className="h-4 w-4" />
            Hospital Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
