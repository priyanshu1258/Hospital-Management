import mongoose, { Types } from "mongoose";
import { AuditLog, IAuditLog } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/db/connect";

export interface RequestInfo {
  headers?: Headers | Record<string, string | string[] | undefined>;
  ip?: string;
}

/**
 * Creates an immutable HIPAA/NABH compliance audit log record.
 */
export async function logAccess(
  userId: string | Types.ObjectId | undefined,
  action: string,
  resourceType: string,
  resourceId: string,
  req?: RequestInfo | Request,
  metadata?: Record<string, unknown>
): Promise<IAuditLog> {
  await connectToDatabase();

  let ip = "127.0.0.1";
  let userAgent = "internal";

  if (req) {
    if ("headers" in req && req.headers) {
      if (typeof (req.headers as Headers).get === "function") {
        const h = req.headers as Headers;
        ip = h.get("x-forwarded-for")?.split(",")[0].trim() || ip;
        userAgent = h.get("user-agent") || userAgent;
      } else {
        const h = req.headers as Record<string, string | string[] | undefined>;
        const rawIp = h["x-forwarded-for"];
        if (typeof rawIp === "string") {
          ip = rawIp.split(",")[0].trim();
        }
        const rawUa = h["user-agent"];
        if (typeof rawUa === "string") {
          userAgent = rawUa;
        }
      }
    }
  }

  const log = await AuditLog.create({
    userId: userId ? new mongoose.Types.ObjectId(userId.toString()) : undefined,
    action,
    resourceType,
    resourceId: resourceId.toString(),
    ip,
    userAgent,
    timestamp: new Date(),
    metadata,
  });

  return log;
}

export default logAccess;
