// auth.ts
import NextAuth from "next-auth"; // Session from next-auth
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import authConfig from "./auth.config";
import { getUserById } from "./data/user";
import { UserRole } from "@prisma/client"; // Import User and UserRole

export const {
    handlers: { GET, POST },
    auth,
    signIn,
    signOut,
} = NextAuth({
    pages: {
        signIn: "/auth/login",
        error: "/auth/error",
    },
    events: {
        async linkAccount({ user }) {
            await db.user.update({
                where: { id: user.id },
                data: {
                    emailVerified: new Date(),
                },
            });
        },
    },
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "credentials") {
                const existingUser = await getUserById(user.id!);

                if (!existingUser?.emailVerified) return false;

                // Check for terms acceptance
                if (!existingUser.termsAccepted) {
                    return "/terms-and-conditions";
                }

                // Check for 2FA
                if (existingUser.twoFactorEnabled) {
                    // Here you would typically generate a 2FA token and send it
                    // For now, we'll just redirect to a 2FA page
                    return "/auth/two-factor";
                }

                // TODO: Update lastLoginIp and lastLoginDevice
            }

            // For OAuth providers or if all checks pass for credentials
            return true;
        },
        async session({ token, session }) {
            if (token.sub && session.user) {
                session.user.id = token.sub;
            }
            if (token.role && session.user) {
                session.user.role = token.role as UserRole;
            }
            if (token.twoFactorEnabled !== undefined && session.user) {
                session.user.twoFactorEnabled = token.twoFactorEnabled;
            }
            if (token.termsAccepted !== undefined && session.user) {
                session.user.termsAccepted = token.termsAccepted;
            }
            if (token.lastLoginIp !== undefined && session.user) {
                session.user.lastLoginIp = token.lastLoginIp;
            }
            if (token.lastLoginDevice !== undefined && session.user) {
                session.user.lastLoginDevice = token.lastLoginDevice;
            }
            return session;
        },
        async jwt({ token }) {
            if (token.sub) {
                const existingUser = await getUserById(token.sub);
                if (existingUser) {
                    token.role = existingUser.role as UserRole;
                    token.twoFactorEnabled = existingUser.twoFactorEnabled;
                    token.termsAccepted = existingUser.termsAccepted;
                    token.lastLoginIp = existingUser.lastLoginIp;
                    token.lastLoginDevice = existingUser.lastLoginDevice;
                }
            }
            return token;
        },
    },
    adapter: PrismaAdapter(db),
    session: { strategy: "jwt" },
    ...authConfig,
});