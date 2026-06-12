import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

const githubClientId = process.env.GITHUB_ID ?? process.env.GITHUB_CLIENT_ID ?? "";
const githubClientSecret =
  process.env.GITHUB_SECRET ?? process.env.GITHUB_CLIENT_SECRET ?? "";

// NextAuth v5 is in transition between AUTH_* and NEXTAUTH_* naming.
// We accept both so production envs "just work".
if (!process.env.NEXTAUTH_SECRET && process.env.AUTH_SECRET) {
  process.env.NEXTAUTH_SECRET = process.env.AUTH_SECRET;
}
if (!process.env.NEXTAUTH_URL && process.env.AUTH_URL) {
  process.env.NEXTAUTH_URL = process.env.AUTH_URL;
}

const githubConfigured = Boolean(githubClientId && githubClientSecret);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: githubConfigured
    ? [
        GitHub({
          clientId: githubClientId,
          clientSecret: githubClientSecret,
        }),
      ]
    : [],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.access_token) token.githubAccessToken = account.access_token;
      if (profile && "id" in profile) token.githubId = String(profile.id);
      if (profile && "login" in profile) token.username = String(profile.login);
      if (profile && "avatar_url" in profile) token.avatarUrl = String(profile.avatar_url);
      return token;
    },
    async session({ session, token }) {
      session.githubAccessToken =
        typeof token.githubAccessToken === "string"
          ? token.githubAccessToken
          : undefined;
      session.user.githubId =
        typeof token.githubId === "string" ? token.githubId : undefined;
      session.user.username = token.username ?? session.user?.name ?? null;
      session.user.avatarUrl = token.avatarUrl ?? session.user?.image ?? null;
      return session;
    },
  },
});

