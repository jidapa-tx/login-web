import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    idToken?: string;
    user: {
      id: string;
      personal_token?: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    personal_token?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    accessToken?: string;
    idToken?: string;
    expiresAt?: number;
    user?: {
      id: string;
      personal_token?: string;
    };
  }
}

