import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { Department } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, ConflictError, ValidationError } from "@/lib/utils/errors";
import { z } from "zod";

const createDepartmentSchema = z.object({
  name: z.string().min(2, "Department name is required"),
  code: z.string().min(2).max(10, "Code must be 2-10 characters").toUpperCase(),
  description: z.string().optional(),
  avgConsultationMin: z.coerce.number().min(5).max(120).default(12),
  isActive: z.boolean().default(true),
});

export async function GET() {
  try {
    await connectToDatabase();
    const departments = await Department.find().sort({ name: 1 }).lean();
    return NextResponse.json({ departments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("admin");
    const body = await req.json();
    const parsed = createDepartmentSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid department data", parsed.error.format());
    }

    await connectToDatabase();

    const existing = await Department.findOne({ code: parsed.data.code });
    if (existing) {
      throw new ConflictError(`Department code '${parsed.data.code}' already exists`);
    }

    const department = await Department.create(parsed.data);

    await logAccess(
      session.user.id,
      "DEPARTMENT_CREATE",
      "Department",
      department._id.toString(),
      req,
      { code: department.code, name: department.name }
    );

    return NextResponse.json({ department }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
