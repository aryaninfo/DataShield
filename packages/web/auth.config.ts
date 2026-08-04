import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "password";

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    Credentials({
      async authorize(credentials) {
        // Check if the provided credentials match the demo credentials
        if (
          credentials.email === DEMO_EMAIL &&
          credentials.password === DEMO_PASSWORD
        ) {
          // If they match, return a mock user object.
          // This object will be stored in the session.
          return { id: "1", name: "Demo User", email: DEMO_EMAIL };
        }
        // If they don't match, return null to indicate failed authentication.
        return null;
      },
    }),
  ],
} satisfies NextAuthConfig;
