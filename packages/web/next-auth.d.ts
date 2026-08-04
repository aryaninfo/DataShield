// next-auth.d.ts (root)
import { UserRole } from "@prisma/client";
import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role?: UserRole;
            termsAccepted?: boolean;
            twoFactorEnabled?: boolean;
            lastLoginIp?: string | null;
            lastLoginDevice?: string | null;
        } & DefaultSession["user"];
    }
    interface User {
        id: string;
        email?: string;
        password?: string;
        role?: UserRole;
        termsAccepted?: boolean;
        twoFactorEnabled?: boolean;
        lastLoginIp?: string | null;
        lastLoginDevice?: string | null;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role?: UserRole;
        sub?: string;
        termsAccepted?: boolean;
        twoFactorEnabled?: boolean;
        lastLoginIp?: string | null;
        lastLoginDevice?: string | null;
    }
}

declare module "@auth/core/adapters" {
    interface AdapterUser extends DefaultSession["user"] {
        role?: UserRole;
        termsAccepted?: boolean;
        twoFactorEnabled?: boolean;
        lastLoginIp?: string | null;
        lastLoginDevice?: string | null;
    }
}