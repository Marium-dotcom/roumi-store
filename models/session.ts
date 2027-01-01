import mongoose, { type InferSchemaType, type Model } from "mongoose";

const sessionSchema = new mongoose.Schema({
  /** SHA-256 of the cookie token, so a leaked database can't be used to sign in. */
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  /** MongoDB deletes the document once this time passes. */
  expiresAt: { type: Date, required: true, expires: 0 },
});

type Session = InferSchemaType<typeof sessionSchema>;

export const SessionModel: Model<Session> =
  (mongoose.models.Session as Model<Session> | undefined) ?? mongoose.model<Session>("Session", sessionSchema);
