import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Fallback secret ONLY for local development, so the landing can run
// before OAuth is configured. Production must set NEXTAUTH_SECRET.
const devSecret =
  process.env.NODE_ENV === "development"
    ? "dev-secret-do-not-use-in-production"
    : undefined;

// Single-user gate: only this Google account can reach the POS through /os.
export const ALLOWED_EMAIL = (
  process.env.ALLOWED_GOOGLE_EMAIL ?? "germanvelezh@gmail.com"
).toLowerCase();

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? devSecret,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ""
    })
  ],
  pages: {
    signIn: "/os",
    error: "/os/denied"
  },
  callbacks: {
    signIn({ user }) {
      if (user.email?.toLowerCase() === ALLOWED_EMAIL) return true;
      // Anyone else lands on a friendly "restricted access" page.
      return "/os/denied";
    }
  }
});
