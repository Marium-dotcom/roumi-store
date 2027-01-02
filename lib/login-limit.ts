import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { LoginAttemptModel } from "@/models/login-attempt";

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

/**
 * Keyed by address and email together, so a stranger can't lock the admin out.
 * The address comes from x-forwarded-for: trust it only behind a host or proxy that sets it.
 */
async function attemptKey(subject: string) {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(`${address}|${subject}`).digest("hex");
}

export const allowLoginAttempt = (email: string) => allowAttempt(email, MAX_ATTEMPTS);

/** Counts this attempt at something from this visitor, and says whether it may go ahead. */
export async function allowAttempt(subject: string, max: number): Promise<boolean> {
  const key = await attemptKey(subject);
  const now = new Date();
  // MongoDB's own cleanup can lag by a minute or so.
  await LoginAttemptModel.deleteOne({ _id: key, expiresAt: { $lte: now } });
  const attempt = await LoginAttemptModel.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + WINDOW_MS) } },
    { upsert: true, returnDocument: "after" },
  );
  return attempt.count <= max;
}

export async function clearLoginAttempts(email: string) {
  await LoginAttemptModel.deleteOne({ _id: await attemptKey(email) });
}
