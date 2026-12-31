import { randomUUID } from "node:crypto";
import { MongoClient, type TopologyDescription } from "mongodb";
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

// Short id that ties log lines from one function instance together.
const instanceId = randomUUID().slice(0, 8);
const LOG_THROTTLE_MS = 60_000;

const logThrottle = new Map<string, { loggedAt: number; suppressed: number }>();
const failingHeartbeats = new Set<string>();
let topologyClosedAt: number | null = null;
let topologyCloseCount = 0;
let connectPromise: Promise<MongoClient> | null = null;

/** Logs at most once per LOG_THROTTLE_MS per key and reports how many repeats were folded in. */
function logMongo(
  level: "info" | "warn" | "error",
  key: string,
  message: string,
  details: Record<string, unknown>,
) {
  const now = Date.now();
  const previous = logThrottle.get(key);
  if (previous && now - previous.loggedAt < LOG_THROTTLE_MS) {
    previous.suppressed += 1;
    return;
  }
  const suppressed = previous?.suppressed ?? 0;
  logThrottle.set(key, { loggedAt: now, suppressed: 0 });
  console[level](message, {
    instance: instanceId,
    ...details,
    ...(suppressed > 0 ? { suppressedSinceLastLog: suppressed } : {}),
  });
}

function summarizeTopology(description: TopologyDescription) {
  return {
    type: description.type,
    setName: description.setName ?? undefined,
    commonWireVersion: description.commonWireVersion,
    logicalSessionTimeoutMinutes:
      description.logicalSessionTimeoutMinutes ?? null,
    servers: Array.from(description.servers.values(), (server) => ({
      address: server.address,
      type: server.type,
      error: server.error?.message,
    })),
  };
}

function topologyFingerprint(description: TopologyDescription) {
  return JSON.stringify({
    type: description.type,
    setName: description.setName ?? null,
    commonWireVersion: description.commonWireVersion,
    logicalSessionTimeoutMinutes:
      description.logicalSessionTimeoutMinutes ?? null,
    servers: Array.from(
      description.servers.values(),
      (server) => `${server.address}:${server.type}`,
    ).sort(),
  });
}

if (!existingClient) {
  // Monitor heartbeat events carry the server address (host:port) in `connectionId`.
  client.on("serverHeartbeatFailed", (event) => {
    const server = event.connectionId;
    failingHeartbeats.add(server);
    logMongo(
      "error",
      `heartbeat:${server}`,
      "[MongoDB] Server heartbeat failed",
      {
        server,
        durationMs: event.duration,
        awaited: event.awaited,
        errorName: event.failure?.name,
        error: event.failure?.message,
      },
    );
  });

  // Only log the failing -> healthy transition so normal heartbeats stay silent.
  client.on("serverHeartbeatSucceeded", (event) => {
    const server = event.connectionId;
    if (!failingHeartbeats.delete(server)) return;
    logThrottle.delete(`heartbeat:${server}`);
    console.info("[MongoDB] Server heartbeat recovered", {
      instance: instanceId,
      server,
      durationMs: event.duration,
    });
  });

  // Per-node transitions such as Unknown -> RSPrimary, or RSPrimary -> Unknown with the causing error.
  client.on("serverDescriptionChanged", (event) => {
    const previous = event.previousDescription;
    const next = event.newDescription;
    const errorChanged =
      (previous.error?.message ?? "") !== (next.error?.message ?? "");
    if (previous.type === next.type && !errorChanged) return;
    logMongo(
      "warn",
      `server:${event.address}:${next.type}:${next.error?.message ?? ""}`,
      "[MongoDB] Server description changed",
      {
        server: event.address,
        from: previous.type,
        to: next.type,
        errorName: next.error?.name,
        error: next.error?.message,
        setName: next.setName ?? undefined,
        minWireVersion: next.minWireVersion,
        maxWireVersion: next.maxWireVersion,
      },
    );
  });

  // Topology summary (type, setName, wire version, session timeout, members).
  // Per-server errors are already reported by serverDescriptionChanged.
  client.on("topologyDescriptionChanged", (event) => {
    const previous = event.previousDescription;
    const next = event.newDescription;
    const fingerprint = topologyFingerprint(next);
    if (fingerprint === topologyFingerprint(previous)) return;
    logMongo("warn", `topology:${fingerprint}`, "[MongoDB] Topology changed", {
      from: previous.type,
      ...summarizeTopology(next),
    });
  });

  client.on("topologyClosed", (event) => {
    topologyClosedAt = Date.now();
    topologyCloseCount += 1;
    logMongo("error", "topologyClosed", "[MongoDB] Topology closed", {
      topologyId: event.topologyId,
      closeCount: topologyCloseCount,
    });
  });

  if (process.env.VERCEL) {
    attachDatabasePool(client);
  }
}

globalForMongo.gearshareAuthMongo = client;

/**
 * Better Auth connects lazily on the cached MongoClient. When that first
 * connection attempt fails, the driver closes the topology it created but the
 * MongoClient keeps pointing at the closed topology, so every later operation
 * in this function instance fails with MongoTopologyClosedError.
 *
 * connect() is a no-op while the topology is connected. After a topology
 * closure it makes the driver build and connect a fresh topology on the same
 * MongoClient (and therefore the same adapter/database references).
 */
export async function ensureAuthMongoConnection(): Promise<void> {
  const recovering = topologyClosedAt !== null;
  if (recovering) {
    logMongo(
      "warn",
      "reconnectAttempt",
      "[MongoDB] Reconnecting cached client after topology closed",
      {
        closedAgoMs: Date.now() - (topologyClosedAt as number),
        closeCount: topologyCloseCount,
      },
    );
  }

  try {
    // Coalesce concurrent callers on this instance (the driver also locks internally).
    connectPromise ??= client.connect().finally(() => {
      connectPromise = null;
    });
    await connectPromise;
  } catch (error) {
    // This attempt closed its topology again; the next request gets a fresh attempt.
    throw error;
  }

  if (recovering) {
    topologyClosedAt = null;
    logMongo(
      "info",
      "reconnectSucceeded",
      "[MongoDB] Cached client reconnected",
      {
        closeCount: topologyCloseCount,
      },
    );
  }
}

const database = client.db(process.env.DB_NAME || "gearshare");
const appUrl = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const trustedOrigins = Array.from(
  new Set(
    [appUrl, process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "")].filter(
      (origin): origin is string => Boolean(origin),
    ),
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
