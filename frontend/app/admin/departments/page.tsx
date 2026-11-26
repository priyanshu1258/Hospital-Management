"use client";

import * as React from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/utils/fetcher";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Building2,
  Plus,
  Users,
  Clock,
  Activity,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DepartmentDoc {
  _id: string;
  name: string;
  code: string;
  description?: string;
  avgConsultationMin: number;
  isActive: boolean;
}

interface DepartmentsResponse {
  departments: DepartmentDoc[];
}

interface MultiDeptQueueResponse {
  departments?: Array<{
    department: { _id: string; name: string; code: string };
    waitingCount: number;
  }>;
}

export default function AdminDepartmentsPage() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [avgConsultMin, setAvgConsultMin] = React.useState("12");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { data, mutate, isLoading } = useSWR<DepartmentsResponse>(
    "/api/departments",
    fetcher,
    { refreshInterval: 5000 }
  );

  const { data: queueData } = useSWR<MultiDeptQueueResponse>(
    "/api/queue?dept=all",
    fetcher,
    { refreshInterval: 5000 }
  );

  const departments = data?.departments || [];

  const handleCreateDepartment = async () => {
    if (!name.trim() || !code.trim()) {
      toast({
        title: "Validation Error",
        description: "Department name and code are required.",
        variant: "warning",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim().toUpperCase(),
          description: description.trim(),
          avgConsultationMin: Number(avgConsultMin) || 12,
          isActive: true,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to create department");
      }

      toast({
        title: "Department Created",
        description: `Department '${resData.department.name}' (${resData.department.code}) added successfully.`,
        variant: "success",
      });

      setName("");
      setCode("");
      setDescription("");
      setAvgConsultMin("12");
      setIsCreateOpen(false);
      await mutate();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error creating department";
      toast({
        title: "Creation Failed",
        description: msg,
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWaitingCount = (deptId: string) => {
    const found = queueData?.departments?.find((d) => d.department._id === deptId);
    return found ? found.waitingCount : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Hospital OPD Departments
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure clinical departments, average consultation duration targets, and track active queue depths.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => mutate()} className="gap-1.5">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-1.5 h-4 w-4" />
                Add Department
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Clinical Department</DialogTitle>
                <DialogDescription>
                  Define a new OPD service clinic, token code prefix, and consultation benchmark.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-3">
                <div className="space-y-1.5">
                  <Label htmlFor="dept-name">Department Name</Label>
                  <Input
                    id="dept-name"
                    placeholder="e.g. Pulmonology & Chest Medicine"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="dept-code">Code Prefix (2-6 letters)</Label>
                  <Input
                    id="dept-code"
                    placeholder="e.g. PULM"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="dept-time">Target Consult Duration (minutes)</Label>
                  <Input
                    id="dept-time"
                    type="number"
                    min="5"
                    max="60"
                    value={avgConsultMin}
                    onChange={(e) => setAvgConsultMin(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="dept-desc">Description</Label>
                  <Textarea
                    id="dept-desc"
                    placeholder="Clinical scope, chamber locations, or specializations..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleCreateDepartment}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Creating..." : "Save Department"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {departments.map((dept) => {
          const waiting = getWaitingCount(dept._id);

          return (
            <Card
              key={dept._id}
              className="border-slate-200 bg-white shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <Badge variant="outline" className="font-mono text-xs font-bold bg-slate-50">
                    {dept.code}
                  </Badge>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 leading-snug">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {dept.description || "General outpatient clinical care"}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                      Target Consult
                    </span>
                    <strong className="text-slate-800 text-sm">
                      {dept.avgConsultationMin}m
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                      Live Queue
                    </span>
                    <strong className="text-blue-600 text-sm">
                      {waiting} waiting
                    </strong>
                  </div>
                </div>
              </CardContent>

              <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Active Service
                </span>
                <span className="font-mono text-[11px]">OPD Station</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
