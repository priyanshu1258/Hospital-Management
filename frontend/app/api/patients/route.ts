import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db/connect";
import { Patient, User, Counter } from "@/lib/db/models";
import { requireRole } from "@/lib/auth/rbac";
import { createPatientSchema } from "@/lib/validators/patient";
import { logAccess } from "@/lib/services/auditService";
import { handleApiError, ValidationError, ConflictError } from "@/lib/utils/errors";

export async function GET(req: NextRequest) {
  try {
    await requireRole("doctor", "admin");
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 50)));

    let filter: Record<string, unknown> = {};
    if (query) {
      filter = {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { hospitalId: { $regex: query, $options: "i" } },
          { phone: { $regex: query, $options: "i" } },
          { abhaRef: { $regex: query, $options: "i" } },
        ],
      };
    }

    const patients = await Patient.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ patients });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("doctor", "admin");
    const body = await req.json();
    const parsed = createPatientSchema.safeParse(body);

    if (!parsed.success) {
      throw new ValidationError("Invalid patient registration details", parsed.error.format());
    }

    await connectToDatabase();

    const year = new Date().getFullYear();
    const counterKey = `hospital_id_${year}`;

    // Atomic sequential hospital ID generation
    const counter = await Counter.findOneAndUpdate(
      { _id: counterKey },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const seq = counter?.seq || 1;
    const hospitalId = `HSP-${year}-${String(seq).padStart(6, "0")}`;

    // Ensure a User account exists or is generated for this patient
    const userEmail = parsed.data.email?.trim();
    const email =
      userEmail ||
      `${hospitalId.toLowerCase().replace(/[^a-z0-9]/g, "")}@patient.hospital.test`;

    let user = await User.findOne({ email });
    if (user && userEmail) {
      const existingPatient = await Patient.findOne({ userId: user._id });
      if (existingPatient) {
        throw new ConflictError("A patient with this email address already exists");
      }
    }

    if (!user) {
      const passwordHash = await bcrypt.hash("Patient@123", 12);
      user = await User.create({
        email,
        passwordHash,
        name: parsed.data.name,
        phone: parsed.data.phone,
        role: "patient",
      });
    }

    const patient = await Patient.create({
      userId: user._id,
      hospitalId,
      name: parsed.data.name,
      dob: parsed.data.dob || "1995-01-01",
      gender: (parsed.data.gender || "male").toLowerCase(),
      phone: parsed.data.phone,
      address: parsed.data.address || "Not specified",
      emergencyContact: parsed.data.emergencyContact || parsed.data.phone,
      abhaRef: parsed.data.abhaRef?.trim() || undefined,
    });

    // Audit log
    await logAccess(
      session.user.id,
      "PATIENT_CREATE",
      "Patient",
      patient._id.toString(),
      req,
      { hospitalId: patient.hospitalId, name: patient.name }
    );

    return NextResponse.json({ patient }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
