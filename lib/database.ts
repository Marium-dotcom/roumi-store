import "server-only";

import mongoose from "mongoose";
import { connectMongoDB } from "@/utils/mongodb";

/**
 * connectMongoDB logs failures without throwing, and returns early when another
 * request is already connecting. Wait for that attempt, then confirm it worked.
 */
export async function connectDatabase() {
  await connectMongoDB();
  await mongoose.connection.asPromise();
  if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected) {
    throw new Error("Database unavailable");
  }
}
