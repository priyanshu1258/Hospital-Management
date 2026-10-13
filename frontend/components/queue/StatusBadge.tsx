import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type QueueStatus =
  | "waiting"
  | "called"
  | "in_consult"
  | "done"
  | "no_show"
  | "abandoned";

export interface StatusBadgeProps {
  status: QueueStatus | string;
  className?: string;
}

const statusConfig: Record<
  string,
  { label: string; className: string }
> = {
  waiting: {
    label: "Waiting",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  called: {
    label: "Called",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  in_consult: {
    label: "In Consultation",
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },
  done: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  no_show: {
    label: "No Show",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  abandoned: {
    label: "Abandoned",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium border", config.className, className)}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current inline-block" />
      {config.label}
    </Badge>
  );
}

export default StatusBadge;
