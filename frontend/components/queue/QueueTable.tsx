"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./StatusBadge";
import { PriorityBadge } from "./PriorityBadge";
import { cn } from "@/lib/utils";
import { Phone, Clock, AlertTriangle } from "lucide-react";

export interface QueueTableItem {
  id: string;
  tokenNumber: number | string;
  patientName: string;
  department?: string;
  priority: number;
  status: string;
  type?: "walkin" | "appointment" | string;
  waitTimeMin?: number;
  arrivalTime?: string;
  isCurrentUser?: boolean;
  doctorName?: string;
}

export interface QueueTableProps {
  entries: QueueTableItem[];
  onCallNext?: (entry: QueueTableItem) => void;
  showCallNext?: boolean;
  highlightCurrentUserId?: string;
  className?: string;
}

export function QueueTable({
  entries,
  onCallNext,
  showCallNext = false,
  highlightCurrentUserId,
  className,
}: QueueTableProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm", className)}>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 sticky top-0 border-b border-slate-200">
            <TableRow>
              <TableHead className="w-24 font-semibold text-slate-700">Token</TableHead>
              <TableHead className="font-semibold text-slate-700">Patient</TableHead>
              <TableHead className="font-semibold text-slate-700">Priority</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Type</TableHead>
              <TableHead className="text-right font-semibold text-slate-700">Est. Wait</TableHead>
              {showCallNext && (
                <TableHead className="text-right font-semibold text-slate-700">Action</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showCallNext ? 7 : 6}
                  className="h-32 text-center text-sm text-slate-500"
                >
                  No patients in queue currently.
                </TableCell>
              </TableRow>
            ) : (
              entries.map((item, index) => {
                const isCurrent =
                  item.isCurrentUser || item.id === highlightCurrentUserId;

                return (
                  <TableRow
                    key={item.id}
                    className={cn(
                      "transition-colors",
                      index % 2 === 1 ? "bg-slate-50/50" : "bg-white",
                      isCurrent && "bg-blue-50/70 border-l-4 border-l-blue-600 font-medium",
                      item.priority === 0 && "border-l-4 border-l-red-600"
                    )}
                  >
                    <TableCell className="font-mono font-bold text-slate-900 tabular-nums">
                      {typeof item.tokenNumber === "number"
                        ? `#${String(item.tokenNumber).padStart(3, "0")}`
                        : item.tokenNumber}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900">
                          {item.patientName}
                        </span>
                        {isCurrent && (
                          <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0">
                            YOU
                          </Badge>
                        )}
                        {item.priority === 0 && (
                          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 inline" />
                        )}
                      </div>
                      {item.department && (
                        <span className="text-xs text-slate-500 block">
                          {item.department}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <PriorityBadge priority={item.priority} />
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>

                    <TableCell className="capitalize text-xs text-slate-600">
                      {item.type || "Walk-in"}
                    </TableCell>

                    <TableCell className="text-right tabular-nums text-sm text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.waitTimeMin !== undefined ? `${item.waitTimeMin}m` : "--"}
                      </span>
                    </TableCell>

                    {showCallNext && (
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={item.status === "waiting" ? "default" : "outline"}
                          className="h-8 gap-1.5 text-xs"
                          onClick={() => onCallNext?.(item)}
                          disabled={item.status !== "waiting"}
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default QueueTable;
