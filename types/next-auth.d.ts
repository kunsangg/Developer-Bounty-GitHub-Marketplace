import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    githubAccessToken?: string;
    user: {
      id?: string;
      githubId?: string;
      username?: string | null;
      avatarUrl?: string | null;
    } & NextAuth["Session"]["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    githubAccessToken?: string;
    githubId?: string;
    username?: string;
    avatarUrl?: string;
  }
}

