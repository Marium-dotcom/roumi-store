import mongoose, { type InferSchemaType, type Model } from "mongoose";

/** Staff accounts only. Customers check out as guests and never get a user record. */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
    /** Left out of query results unless asked for with .select("+passwordHash"). */
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin"], required: true },
    /**
     * Set only on the admin created from /register. The unique index allows one
     * such user, even if two people submit the form at the same moment.
     */
    setupKey: { type: String, enum: ["first-admin"], unique: true, sparse: true, select: false },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema>;

// Reuse the compiled model when the dev server reloads this file.
export const UserModel: Model<User> =
  (mongoose.models.User as Model<User> | undefined) ?? mongoose.model<User>("User", userSchema);
