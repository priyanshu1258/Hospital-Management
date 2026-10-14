"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Shield, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Administrative Console boundary captured error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md border-purple-200 bg-white shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-700">
            <Shield className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-bold text-slate-900">
            Administrative Console Error
          </CardTitle>
          <p className="text-xs text-slate-500 mt-1">
            An error occurred while loading hospital analytics or queue dispatcher controls.
          </p>
        </CardHeader>

        <CardContent className="text-center">
          <div className="rounded-lg bg-slate-50 p-3 text-left border border-slate-200 text-xs text-slate-700 font-mono overflow-auto max-h-28">
            {error.message || "Administrative operation error"}
            {error.digest && (
              <p className="mt-1 text-[10px] text-slate-400">Digest: {error.digest}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => reset()}
            className="flex-1 gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry View
          </Button>
          <Button
            asChild
            size="sm"
            className="flex-1 gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Link href="/admin/dashboard">
              <Home className="h-3.5 w-3.5" />
              Admin Command Center
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
