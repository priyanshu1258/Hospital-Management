import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import { Clock, User, Building, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TokenCardProps {
  tokenNumber: number | string;
  departmentName: string;
  departmentCode?: string;
  position?: number;
  estimatedWaitMin?: number;
  status: string;
  doctorName?: string;
  className?: string;
}

export function TokenCard({
  tokenNumber,
  departmentName,
  departmentCode = "MED",
  position,
  estimatedWaitMin,
  status,
  doctorName,
  className,
}: TokenCardProps) {
  const formattedToken =
    typeof tokenNumber === "number"
      ? `${departmentCode}-${String(tokenNumber).padStart(3, "0")}`
      : tokenNumber;

  return (
    <Card className={cn("overflow-hidden border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-slate-50 shadow-md", className)}>
      <div className="bg-blue-600 px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building className="h-4 w-4 opacity-90" />
          <span className="text-sm font-semibold tracking-wide uppercase">{departmentName}</span>
        </div>
        <StatusBadge status={status} className="bg-white/95 text-slate-900 border-none shadow-sm" />
      </div>

      <CardContent className="p-6">
        <div className="text-center py-4">
          <p className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Your Queue Token</p>
          <div className="text-5xl font-extrabold text-blue-600 tracking-tight tabular-nums my-2">
            {formattedToken}
          </div>
          {doctorName && (
            <p className="text-sm text-slate-600 flex items-center justify-center gap-1.5 mt-1">
              <User className="h-4 w-4 text-slate-400" />
              <span>Assigned to: <strong className="text-slate-800">{doctorName}</strong></span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
          <div className="bg-white rounded-lg border border-slate-200 p-3 text-center">
            <p className="text-xs text-slate-500 font-medium">Queue Position</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {position !== undefined ? (
                <>#{position}</>
              ) : (
                <span className="text-sm text-slate-400">In consult</span>
              )}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-3 text-center">
            <p className="text-xs text-slate-500 font-medium">Est. Wait Time</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5 flex items-center justify-center gap-1">
              <Clock className="h-4 w-4 text-blue-500 inline" />
              {estimatedWaitMin !== undefined ? `${estimatedWaitMin}m` : "Ready"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default TokenCard;
