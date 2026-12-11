import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error("MONGODB_URI is required for Better Auth.");

const globalForMongo = globalThis as typeof globalThis & {
  gearshareAuthMongo?: MongoClient;
};
const client = globalForMongo.gearshareAuthMongo ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production")
  globalForMongo.gearshareAuthMongo = client;
const database = client.db(process.env.DB_NAME || "gearshare");
const appUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

export const auth = betterAuth({
  appName: "Gearshare",
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appUrl],
  database: mongodbAdapter(database, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  },
  user: {
    additionalFields: {
      // Role input বন্ধ রাখা হয়েছে: public registration দিয়ে কেউ Admin/Owner হতে পারবে না।
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role || "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});
