import NextAuth, { DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db/connect";
import { User, Patient, Doctor } from "@/lib/db/models";
import { loginSchema } from "@/lib/validators/auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "admin" | "doctor" | "patient";
      patientId?: string;
      doctorId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    role?: "admin" | "doctor" | "patient";
    patientId?: string;
    doctorId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "admin" | "doctor" | "patient";
    patientId?: string;
    doctorId?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-32-chars",
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours expiry
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;

        await connectToDatabase();
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        let patientId: string | undefined = undefined;
        let doctorId: string | undefined = undefined;

        if (user.role === "patient") {
          const patientProfile = await Patient.findOne({ userId: user._id });
          if (patientProfile) {
            patientId = patientProfile._id.toString();
          }
        } else if (user.role === "doctor") {
          const doctorProfile = await Doctor.findOne({ userId: user._id });
          if (doctorProfile) {
            doctorId = doctorProfile._id.toString();
          }
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          patientId,
          doctorId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.patientId = user.patientId;
        token.doctorId = user.doctorId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "admin" | "doctor" | "patient";
        session.user.patientId = token.patientId as string | undefined;
        session.user.doctorId = token.doctorId as string | undefined;
      }
      return session;
    },
  },
});
