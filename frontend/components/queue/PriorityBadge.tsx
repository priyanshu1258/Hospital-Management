import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PriorityBadgeProps {
  priority: 0 | 1 | 2 | 3 | number;
  className?: string;
  showIcon?: boolean;
}

const priorityConfig: Record<
  number,
  { label: string; code: string; className: string }
> = {
  0: {
    label: "Emergency",
    code: "P0",
    className: "bg-red-50 text-red-700 border-red-200 font-semibold",
  },
  1: {
    label: "Urgent",
    code: "P1",
    className: "bg-amber-50 text-amber-700 border-amber-200 font-semibold",
  },
  2: {
    label: "Standard",
    code: "P2",
    className: "bg-blue-50 text-blue-700 border-blue-200 font-medium",
  },
  3: {
    label: "Routine",
    code: "P3",
    className: "bg-slate-100 text-slate-700 border-slate-200 font-medium",
  },
};

export function PriorityBadge({
  priority,
  className,
  showIcon = true,
}: PriorityBadgeProps) {
  const config = priorityConfig[priority] || priorityConfig[3];

  return (
    <Badge
      variant="outline"
      className={cn("rounded-md px-2 py-0.5 text-xs border tracking-tight", config.className, className)}
    >
      <span className="font-bold mr-1">{config.code}</span>
      {config.label}
    </Badge>
  );
}

export default PriorityBadge;
