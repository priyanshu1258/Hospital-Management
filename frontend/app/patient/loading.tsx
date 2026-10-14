import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function PatientLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>

      {/* KPI Cards skeleton */}
      <LoadingSkeleton variant="kpi" count={4} />

      {/* Table skeleton */}
      <LoadingSkeleton variant="table" count={5} />
    </div>
  );
}
