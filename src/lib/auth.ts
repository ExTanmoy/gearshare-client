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
  appName: "GearShare",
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
      // Allow ONLY customer/owner selection during signup; databaseHook strictly blocks admin & self-approval
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      ownerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      profileImage: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole = String(user.role || "customer").toLowerCase();
          const safeRole = requestedRole === "owner" ? "owner" : "customer";
          const safeOwnerStatus = safeRole === "owner" ? "pending" : "none";
          const image = typeof user.image === "string" ? user.image : "";

          return {
            data: {
              ...user,
              role: safeRole,
              ownerStatus: safeOwnerStatus,
              profileImage: image,
              isBanned: false,
              wishlist: [],
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role || "customer",
          ownerStatus: (user as { ownerStatus?: string }).ownerStatus || "none",
        }),
      },
    }),
    nextCookies(),
  ],
});
