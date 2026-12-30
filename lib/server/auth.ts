import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { MongoServerError, ObjectId } from "mongodb";
import type { NextRequest, NextResponse } from "next/server";
import { analyze, blank, type Profile } from "../engine";
import { digest, storage, throttle } from "./db";
import { Problem, read, respond, route, secureHost } from "./http";
import { accountInput, loginInput, signupInput } from "./input";

const cookie = "skillbridge_session";
const lifetime = 14 * 24 * 60 * 60;
const unauthorized = () => new Problem(401, "Sign in to access this account.");

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (error, value) => (error ? reject(error) : resolve(value)),
    );
  });
}

function setCookie(req: NextRequest, response: NextResponse, value: string) {
  response.cookies.set(cookie, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureHost(req),
    path: "/",
    maxAge: value ? lifetime : 0,
  });
  return response;
}

function sessionId(req: NextRequest) {
  const token = req.cookies.get(cookie)?.value;
  return token && /^[\w-]{43}$/.test(token) ? digest("session:" + token) : null;
}

async function issue(
  req: NextRequest,
  user: { _id: ObjectId; profile: Profile; email: string },
) {
  const { sessions } = await storage();
  const token = randomBytes(32).toString("base64url");
  await sessions.insertOne({
    _id: digest("session:" + token),
    owner: user._id,
    expiresAt: new Date(Date.now() + lifetime * 1000),
  });
  return setCookie(
    req,
    respond({ profile: user.profile, email: user.email }),
    token,
  );
}

async function owner(req: NextRequest) {
  const _id = sessionId(req);
  if (!_id) throw unauthorized();
  const { sessions } = await storage();
  const session = await sessions.findOne({
    _id,
    expiresAt: { $gt: new Date() },
  });
  if (!session) throw unauthorized();
  return session.owner;
}

export const signup = route(async (req) => {
  const {
    email,
    password,
    name,
    profile: previous,
  } = await read(
    req,
    signupInput,
    "Use a valid email, a name up to 60 characters, and a password of 10–128 characters.",
  );
  await throttle(req, "signup", 12);
  const { users } = await storage();
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(password, salt)).toString("hex");
  const profile = { ...(previous ?? blank()), name };
  const now = new Date();
  const user = {
    _id: new ObjectId(),
    email,
    hash,
    salt,
    profile,
    snapshot: analyze(profile),
    createdAt: now,
    updatedAt: now,
  };
  try {
    await users.insertOne(user);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      throw new Problem(
        409,
        "This email already has an account. Please sign in.",
      );
    }
    throw error;
  }
  return issue(req, user);
});

export const login = route(async (req) => {
  const { email, password } = await read(
    req,
    loginInput,
    "Enter a valid email and a password of 10–128 characters.",
  );
  await throttle(req, "login", 20);
  await throttle(req, "login-email", 6, email);
  const { users } = await storage();
  const user = await users.findOne({ email });
  const candidate = await derive(
    password,
    user?.salt ?? randomBytes(16).toString("hex"),
  );
  if (!user || !timingSafeEqual(candidate, Buffer.from(user.hash, "hex"))) {
    throw new Problem(401, "Email or password is incorrect.");
  }
  return issue(req, user);
});

export const logout = route(async (req) => {
  const _id = sessionId(req);
  if (_id) {
    const { sessions } = await storage();
    await sessions.deleteOne({ _id });
  }
  return setCookie(req, respond({ ok: true }), "");
});

const projection = { _id: 0, profile: 1, email: 1 };

export const account = route(async (req) => {
  const optional =
    req.nextUrl.searchParams.get("optional") === "1" ||
    req.nextUrl.pathname === "/api/session";
  try {
    const _id = await owner(req);
    const { users } = await storage();
    const user = await users.findOne({ _id }, { projection });
    if (!user) throw unauthorized();
    return respond(user);
  } catch (error) {
    if (optional && error instanceof Problem && error.status === 401) {
      return respond({ profile: null, email: null });
    }
    throw error;
  }
});

export const save = route(async (req) => {
  const _id = await owner(req);
  await throttle(req, "save", 120, _id.toHexString());
  const { profile } = await read(
    req,
    accountInput,
    "Check your profile details and try again.",
  );
  if (!profile.name) throw new Problem(400, "Enter a display name.");
  const { users } = await storage();
  const expected = req.headers.get("x-skillbridge-account");
  // Check stale tabs against the authenticated owner. Never use the hint alone for ownership.
  const filter = expected
    ? { _id, email: decodeURIComponent(expected) }
    : { _id };
  const user = await users.findOneAndUpdate(
    filter,
    { $set: { profile, snapshot: analyze(profile), updatedAt: new Date() } },
    { returnDocument: "after", projection },
  );
  if (!user) throw unauthorized();
  return respond(user);
});
