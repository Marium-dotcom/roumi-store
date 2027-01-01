import "server-only";

import mongoose, { type Types } from "mongoose";
import { connectDatabase } from "@/lib/database";
import { hashPassword, verifyPassword } from "@/lib/password";
import { UserModel } from "@/models/user";

export async function hasAdmin(): Promise<boolean> {
  await connectDatabase();
  return (await UserModel.exists({ role: "admin" })) !== null;
}

export type CreateAdminResult = "created" | "admin-exists";

export async function createFirstAdmin(input: {
  name: string;
  email: string;
  password: string;
}): Promise<CreateAdminResult> {
  if (await hasAdmin()) return "admin-exists";

  // The unique indexes are what make this safe, so make sure they exist before writing.
  await UserModel.createIndexes();

  try {
    await UserModel.create({
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      role: "admin",
      setupKey: "first-admin",
    });
    return "created";
  } catch (error) {
    // Duplicate key: someone else registered between the check and the write.
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) return "admin-exists";
    throw error;
  }
}

/** Checked when the email is unknown, so both cases take the same time. */
let decoyHash: Promise<string> | undefined;

/** Returns the admin's id when the email and password match, otherwise null. */
export async function checkAdminPassword(email: string, password: string): Promise<Types.ObjectId | null> {
  await connectDatabase();
  const user = await UserModel.findOne({ email, role: "admin" }).select("+passwordHash");
  const hash = user?.passwordHash ?? (await (decoyHash ??= hashPassword("decoy")));
  const matches = await verifyPassword(password, hash);
  return user && matches ? user._id : null;
}
