import { createHmac } from "node:crypto";
import { MongoClient, ObjectId } from "mongodb";
import type { NextRequest } from "next/server";
import type { Profile, analyze } from "../engine";
import { Problem } from "./http";

type User = {
  _id: ObjectId;
  email: string;
  salt: string;
  hash: string;
  profile: Profile;
  snapshot: ReturnType<typeof analyze>;
  createdAt: Date;
  updatedAt: Date;
};
type Session = { _id: string; owner: ObjectId; expiresAt: Date };
type Bucket = { _id: string; count: number; expiresAt: Date };

function secret() {
  const key = process.env.AUTH_SECRET;
  if (!key || key.length < 32)
    throw new Problem(503, "Account security is not configured.");
  return key;
}

export function digest(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

async function connect() {
  secret();
  const uri = process.env.MONGODB_URI;
  const database = process.env.MONGODB_DB || "skillbridge_ai";
  if (!uri || database !== "skillbridge_ai")
    throw new Problem(
      503,
      "Account storage is not configured. Guest mode is available.",
    );
  const client = new MongoClient(uri, {
    maxPoolSize: 8,
    maxIdleTimeMS: 60000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 8000,
    waitQueueTimeoutMS: 5000,
  });
  try {
    await client.connect();
    const db = client.db(database);
    const users = db.collection<User>("users");
    const sessions = db.collection<Session>("sessions");
    const limits = db.collection<Bucket>("rate_limits");
    await Promise.all([
      users.createIndex({ email: 1 }, { unique: true }),
      sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
    return { users, sessions, limits };
  } catch (error) {
    await client.close();
    throw error;
  }
}

const shared = globalThis as typeof globalThis & {
  skillbridgeConnection?: ReturnType<typeof connect>;
};
export function storage() {
  return (shared.skillbridgeConnection ??= connect().catch((error) => {
    delete shared.skillbridgeConnection;
    throw error;
  }));
}

function visitor(req: NextRequest) {
  // Outside Vercel, forwarded headers may be supplied by untrusted clients.
  return process.env.VERCEL === "1"
    ? (req.headers.get("x-real-ip") ?? "unknown")
    : "local";
}

export async function throttle(
  req: NextRequest,
  scope: string,
  max: number,
  key = visitor(req),
) {
  const { limits } = await storage();
  const minute = Math.floor(Date.now() / 60000);
  const result = await limits.findOneAndUpdate(
    { _id: digest(JSON.stringify([scope, key, minute])) },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((minute + 2) * 60000) },
    },
    { upsert: true, returnDocument: "after" },
  );
  if (!result || result.count > max)
    throw new Problem(429, "Too many requests. Please wait a minute.");
}

// Gemini also works on guest-only installations without a database.
let minute = -1;
let requests = 0;
export async function limitAI(req: NextRequest) {
  if (process.env.MONGODB_URI && process.env.AUTH_SECRET)
    return throttle(req, "ai", 6);
  const now = Math.floor(Date.now() / 60000);
  if (now !== minute) {
    minute = now;
    requests = 0;
  }
  if (++requests > 6)
    throw new Problem(429, "Too many AI requests. Please wait a minute.");
}
