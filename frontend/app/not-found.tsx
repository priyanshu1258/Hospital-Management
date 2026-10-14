import Link from "next/link";
import { FileQuestion, Hospital, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-6">
        <FileQuestion className="h-8 w-8" />
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        404 — Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-500 max-w-md">
        The clinical desk or patient page you are looking for does not exist or may have been relocated.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button asChild variant="outline" className="gap-2">
          <Link href="javascript:history.back()">
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Link>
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
