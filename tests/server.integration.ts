import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";
import { analyze, blank, sample } from "../lib/engine";

const origin = process.env.SERVER_TEST_URL;
const uri = process.env.SERVER_TEST_MONGO;
const local = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
const localDb = /^mongodb:\/\/(localhost|127\.0\.0\.1):\d+\/?$/;

test(
  "account lifecycle, ownership, progress and session persistence against localhost",
  {
    skip: origin
      ? false
      : "Set SERVER_TEST_URL to an isolated local test server",
  },
  async () => {
    assert.ok(origin && local.test(origin));
    if (uri) assert.match(uri, localDb);
    const password = randomUUID();
    const first = { email: randomUUID() + "@example.test", password };
    const second = {
      email: randomUUID() + "@example.test",
      password: randomUUID(),
    };
    const initial = { ...sample(), name: "Asha" };
    const changed = {
      ...initial,
      career: "java" as const,
      hours: 11,
      done: ["git", "sql"],
      name: "Asha B.",
    };
    const cookie = (response: Response) => {
      const value = response.headers.get("set-cookie") ?? "";
      assert.match(value, /HttpOnly/i);
      assert.match(value, /SameSite=Lax/i);
      return value.split(";")[0];
    };
    const send = async (
      path: string,
      method = "GET",
      body?: unknown,
      token = "",
      headers: Record<string, string> = {},
    ) => {
      return fetch(origin + "/api/" + path, {
        method,
        headers: {
          "content-type": "application/json",
          origin,
          cookie: token,
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    };
    assert.equal((await send("account")).status, 401);
    assert.equal(
      (await send("account", "PUT", { profile: initial })).status,
      401,
    );
    assert.equal(
      (
        await send("signup", "POST", { ...first, name: "Asha" }, "", {
          origin: "https://example.org",
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await send("signup", "POST", {
          ...first,
          name: "Asha",
          password: "short",
        })
      ).status,
      400,
    );
    const enrolled = await send("signup", "POST", {
      ...first,
      name: "Asha",
      profile: initial,
    });
    assert.equal(enrolled.status, 200);
    assert.deepEqual(await enrolled.json(), {
      email: first.email,
      profile: initial,
    });
    const a = cookie(enrolled);
    assert.equal(
      (
        await send("signup", "POST", {
          ...first,
          email: first.email.toUpperCase(),
          name: "Duplicate",
        })
      ).status,
      409,
    );
    assert.equal(
      (await send("login", "POST", { ...first, password: randomUUID() }))
        .status,
      401,
    );
    assert.equal(
      (
        await send(
          "account",
          "PUT",
          { profile: changed, owner: second.email },
          a,
        )
      ).status,
      400,
    );
    const saved = await send("account", "PUT", { profile: changed }, a, {
      "x-skillbridge-account": encodeURIComponent(first.email),
    });
    assert.equal(saved.status, 200);
    assert.deepEqual(await saved.json(), {
      profile: changed,
      email: first.email,
    });
    const b = cookie(await send("signup", "POST", { ...second, name: "Dev" }));
    const other = { email: second.email, profile: { ...blank(), name: "Dev" } };
    assert.deepEqual(
      await (await send("account", "GET", undefined, b)).json(),
      other,
    );
    assert.equal(
      (
        await send("account", "PUT", { profile: changed }, b, {
          "x-skillbridge-account": encodeURIComponent(first.email),
        })
      ).status,
      401,
    );
    assert.deepEqual(
      await (await send("account", "GET", undefined, b)).json(),
      other,
    );
    const signedIn = await send("login", "POST", first);
    assert.deepEqual(await signedIn.json(), {
      email: first.email,
      profile: changed,
    });
    const fresh = cookie(signedIn);
    assert.notEqual(a, fresh);
    assert.equal((await send("logout", "POST", {}, a)).status, 200);
    assert.equal((await send("account", "GET", undefined, a)).status, 401);
    assert.equal((await send("account", "GET", undefined, fresh)).status, 200);
    assert.equal((await send("logout", "POST", {}, fresh)).status, 200);
    assert.equal((await send("logout", "POST", {}, b)).status, 200);
    assert.equal((await send("account", "GET", undefined, b)).status, 401);
    if (uri) {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
      try {
        const db = client.db("skillbridge_ai");
        const record = await db
          .collection("users")
          .findOne({ email: first.email });
        assert.ok(record);
        assert.equal(record.password, undefined);
        assert.equal(record.hash.length, 128);
        assert.deepEqual(record.profile, changed);
        assert.deepEqual(record.snapshot, analyze(changed));
        assert.equal(
          await db.collection("sessions").countDocuments({ owner: record._id }),
          0,
        );
      } finally {
        await client.close();
      }
    }
  },
);
