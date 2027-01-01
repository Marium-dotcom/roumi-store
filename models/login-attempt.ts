import mongoose, { type InferSchemaType, type Model } from "mongoose";

const loginAttemptSchema = new mongoose.Schema({
  /** Hash of the visitor's address and the email they tried. */
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

type LoginAttempt = InferSchemaType<typeof loginAttemptSchema>;

export const LoginAttemptModel: Model<LoginAttempt> =
  (mongoose.models.LoginAttempt as Model<LoginAttempt> | undefined) ??
  mongoose.model<LoginAttempt>("LoginAttempt", loginAttemptSchema);
