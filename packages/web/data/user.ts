// src/data/user.ts
import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";

interface AuthUser {
    id: string;
    name?: string | null;
    email?: string | null;  // Keep null for Prisma compatibility
    password?: string | null;  // Updated to allow string, null, or undefined
    role: UserRole;
    emailVerified?: Date | null;
    twoFactorEnabled?: boolean;
    termsAccepted?: boolean;
    lastLoginIp?: string | null;
    lastLoginDevice?: string | null;
}

export const getUserByEmail = async (email: string | null | undefined): Promise<AuthUser | null> => {
    if (!email) {
        console.log("Email is null or undefined, returning null");
        return null;
    }
    
    try {
        const user = await db.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                password: true,
                role: true,
                emailVerified: true,
                twoFactorEnabled: true,
                termsAccepted: true,
                lastLoginIp: true,
                lastLoginDevice: true,
            },
        });
        return user;
    } catch (error) {
        console.error("Failed to fetch user by email:", error);
        return null;
    }
};

export const getUserById = async (id: string): Promise<AuthUser | null> => {
    try {
        const user = await db.user.findUnique({
            where: { id },
            select: { 
                id: true, 
                role: true, 
                emailVerified: true,
                twoFactorEnabled: true,
                termsAccepted: true,
                lastLoginIp: true,
                lastLoginDevice: true,
            },
        });
        return user;
    } catch (error) {
        console.error("Failed to fetch user by ID:", error);
        return null;
    }
};