import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export class Problem extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function respond(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function secureHost(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  return (
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ||
    req.headers.get("x-forwarded-proto") === "https"
  );
}

function verifyOrigin(req: NextRequest) {
  const origin =
    (secureHost(req) ? "https://" : "http://") + req.headers.get("host");
  const site = req.headers.get("sec-fetch-site");
  if (
    origin !== req.headers.get("origin") ||
    (site && site !== "same-origin")
  ) {
    throw new Problem(403, "Open SkillBridge in this window and try again.");
  }
}

export function route(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    try {
      if (req.method !== "GET") verifyOrigin(req);
      return await handler(req);
    } catch (error) {
      if (error instanceof Problem)
        return respond({ error: error.message }, error.status);
      // Driver and transport errors may contain secrets. Never reflect or log them.
      return respond({ error: "Service unavailable. Try again shortly." }, 503);
    }
  };
}

export async function read<T>(
  req: NextRequest,
  schema: z.ZodType<T>,
  message: string,
) {
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    throw new Problem(415, "Use application/json.");
  }
  const limit = 192 * 1024;
  const reader = req.body?.getReader();
  if (!reader) throw new Problem(400, message);
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Problem(413, "Request too large.");
    }
    chunks.push(value);
  }
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Problem(400, "Invalid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new Problem(400, message);
  return result.data;
}
