import "server-only";

import { connection } from "next/server";

/**
 * Where InstaPay transfers go, from YOUR_INSTAPAY_USERNAME in the .env file. Null while
 * that is empty. Read on every visit rather than once during the build, so a new value
 * only needs a restart.
 */
export async function getInstapayUsername(): Promise<string | null> {
  await connection();
  return process.env.YOUR_INSTAPAY_USERNAME?.trim() || null;
}
