import { type NextRequest } from "next/server";
import { account } from "../../../lib/server/auth";
import { respond } from "../../../lib/server/http";

export async function GET(req: NextRequest) {
  const response = await account(req);
  if (!response.ok) return response;
  const session = await response.json();
  return respond({
    ...session,
    gemini: !!process.env.GEMINI_API_KEY?.trim(),
    accounts:
      !!process.env.MONGODB_URI &&
      (process.env.AUTH_SECRET?.length ?? 0) >= 32 &&
      (process.env.MONGODB_DB || "skillbridge_ai") === "skillbridge_ai",
  });
}
