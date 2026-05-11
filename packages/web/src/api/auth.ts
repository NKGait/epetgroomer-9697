import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { autumn } from "autumn-js/better-auth";
import { database } from "./database";
import * as schema from "./database/schema";

export const createAuth = (baseURL: string) =>
  betterAuth({
    database: drizzleAdapter(database, {
      provider: "sqlite",
    }),
    emailAndPassword: {
      enabled: true,
    },
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL,
    trustedOrigins: async (request) => {
      const origin = request?.headers.get("origin");
      if (origin) return [origin];
      return [];
    },
    user: {
      additionalFields: {
        phone: { type: "string", required: false },
        role: { type: "string", required: false, defaultValue: "customer" },
      },
    },
    plugins: [autumn()],
  });

export const auth = createAuth(process.env.WEBSITE_URL ?? "http://localhost:4200");
