import { auth } from "@/lib/auth/auth";
import { UnauthorizedError, ForbiddenError } from "@/lib/utils/errors";
import { UserRole } from "@/lib/db/models/User";

export async function requireAuth() {
  const session = await auth();
  if (!session || !session.user) {
    throw new UnauthorizedError("You must be logged in to perform this action");
  }
  return session;
}

export async function requireRole(...roles: UserRole[]) {
  const session = await requireAuth();
  const userRole = session.user.role as UserRole | undefined;

  if (!userRole || !roles.includes(userRole)) {
    throw new ForbiddenError(
      `Access denied. Required roles: [${roles.join(", ")}]. Current role: '${userRole || "unknown"}'`
    );
  }

  return session;
}
