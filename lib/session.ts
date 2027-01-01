import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Types } from "mongoose";
import { connectDatabase } from "@/lib/database";
import { SessionModel } from "@/models/session";
import { UserModel } from "@/models/user";

const COOKIE = "roumi_session";
const DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface Admin {
  id: string;
  name: string;
  email: string;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Call from a server action: cookies can't be set while rendering. */
export async function createSession(userId: Types.ObjectId) {
  await connectDatabase();
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DURATION_MS);
  await SessionModel.create({ tokenHash: hashToken(token), userId, expiresAt: expires });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function deleteSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  store.delete(COOKIE);
  if (!token) return;
  await connectDatabase();
  await SessionModel.deleteOne({ tokenHash: hashToken(token) });
}

/** The signed-in admin, or null. Runs once per request however often it is called. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  // Sessions depend on the current time, so never run this while prerendering or prefetching.
  await connection();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  await connectDatabase();
  const session = await SessionModel.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await UserModel.findOne({ _id: session.userId, role: "admin" });
  return user && { id: user.id, name: user.name, email: user.email };
});

/** Use at the top of every admin page and every admin server action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}
