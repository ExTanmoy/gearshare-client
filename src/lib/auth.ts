import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

import { attachDatabasePool } from "@vercel/functions";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error("MONGODB_URI is required for Better Auth.");

const globalForMongo = globalThis as typeof globalThis & {
  gearshareAuthMongo?: MongoClient;
};

// Reuse a single MongoClient across HMR reloads and serverless invocations to prevent MongoTopologyClosedError
const existingClient = globalForMongo.gearshareAuthMongo;

const client =
  existingClient ??
  new MongoClient(mongoUri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 5000,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    retryWrites: true,
    retryReads: true,
  });

if (!existingClient) {
  client.on("serverHeartbeatFailed", (event) => {
    console.error("[MongoDB] Heartbeat Failed:", {
      address: event.connectionId,
      duration: event.duration,
      error: event.failure?.message,
    });
  });

  client.on("topologyDescriptionChanged", (event) => {
    console.warn("[MongoDB] Topology Changed:", {
      from: event.previousDescription.type,
      to: event.newDescription.type,
      servers: Array.from(
        event.newDescription.servers,
        ([address, server]) => ({
          address,
          type: server.type,
          error: server.error?.message,
        }),
      ),
    });
  });

  client.on("topologyClosed", () => {
    console.error("[MongoDB] Topology Closed!");
  });

  if (process.env.VERCEL) {
    attachDatabasePool(client);
  }
}

globalForMongo.gearshareAuthMongo = client;

const database = client.db(process.env.DB_NAME || "gearshare");
const appUrl = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const trustedOrigins = Array.from(
  new Set(
    [appUrl, process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "")]
      .filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = betterAuth({
  appName: "GearShare",
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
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
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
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
