import { auth, ensureAuthMongoConnection } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const runtime = "nodejs";

const { GET: authGET, POST: authPOST } = toNextJsHandler(auth);

// A failed first connect leaves the cached MongoClient on a closed topology.
// Re-open it before Better Auth runs so one network blip cannot poison this instance.
export async function GET(request: Request) {
  await ensureAuthMongoConnection();
  return authGET(request);
}

export async function POST(request: Request) {
  await ensureAuthMongoConnection();
  return authPOST(request);
}
