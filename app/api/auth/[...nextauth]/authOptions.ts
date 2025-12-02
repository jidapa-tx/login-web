import { NextAuthOptions } from "next-auth";

const DIGITALID_BASE_URL = process.env.DIGITALID_BASE_URL;
const REDIRECT_AFTER_LOGIN = process.env.REDIRECT_AFTER_LOGIN || "http://localhost:3000";

export const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "digitalid",
      name: "Digital ID",
      type: "oauth",

      authorization: {
        url: `${DIGITALID_BASE_URL}/connect/authorize`,
        params: {
          scope: "openid personal_token ial_level_require",
          response_type: "code",
        },
      },

      token: {
        url: `${DIGITALID_BASE_URL}/connect/token`,
        async request(context) {
          const { provider, params } = context;
          const { DIGITALID_CLIENT_ID, DIGITALID_CLIENT_SECRET, NEXTAUTH_URL } = process.env;

          const credentials = `${DIGITALID_CLIENT_ID}:${DIGITALID_CLIENT_SECRET}`;
          const basicAuth = Buffer.from(credentials).toString("base64");

          const body = new URLSearchParams({
            grant_type: "authorization_code",
            code: params.code as string,
            redirect_uri: `${NEXTAUTH_URL}/api/auth/callback/digitalid`,
          });

          const tokenUrl = typeof provider.token === 'string'
            ? provider.token
            : provider.token?.url;

          if (!tokenUrl) {
            throw new Error("Token URL not configured");
          }

          const tokenResponse = await fetch(tokenUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              "Authorization": `Basic ${basicAuth}`,
            },
            body: body.toString(),
          });

          const tokens = await tokenResponse.json();

          if (!tokenResponse.ok) {
            throw new Error(tokens.error_description || tokens.error || "Failed to fetch token");
          }

          if (tokens.expires_in) {
            tokens.expires_at = Math.floor(Date.now() / 1000) + tokens.expires_in;
          }

          return { tokens };
        },
      },

      userinfo: {
        url: `${DIGITALID_BASE_URL}/connect/userinfo`,
        async request(context) {
          const userinfoUrl = typeof context.provider.userinfo === 'string'
            ? context.provider.userinfo
            : context.provider.userinfo?.url;

          if (!userinfoUrl) {
            throw new Error("UserInfo URL not configured");
          }

          const response = await fetch(userinfoUrl, {
            headers: {
              Authorization: `Bearer ${context.tokens.access_token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Failed to fetch user info");
          }

          return await response.json();
        },
      },

      clientId: process.env.DIGITALID_CLIENT_ID!,
      clientSecret: process.env.DIGITALID_CLIENT_SECRET!,

      profile(profile) {
        return {
          id: (profile.sub || profile.UserId) as string,
          personal_token: profile.personal_token as string,
        };
      },
    },
  ],

  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        token.accessToken = account.access_token;
        token.idToken = account.id_token;
        token.expiresAt = account.expires_at ? account.expires_at * 1000 : Date.now() + 3600 * 1000;
        token.user = user;
      }
      return token;
    },

    async session({ session, token }) {
      if (token.user) {
        session.user = token.user;
      }
      if (token.accessToken) {
        session.accessToken = token.accessToken as string;
      }
      if (token.idToken) {
        session.idToken = token.idToken as string;
      }
      return session;
    },

    async redirect({ baseUrl }) {
      // หลัง login สำเร็จ redirect ไปยัง czp-web (port 3000)
      return REDIRECT_AFTER_LOGIN;
    },
  },

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },
};

