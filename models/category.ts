import mongoose, { type InferSchemaType, type Model } from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    /** The category this one sits inside, or null for a main category. */
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    /** Made from the name. */
    slug: { type: String, required: true, maxlength: 80 },
    /** Full address including every parent, such as "makeup/lips/lipstick". */
    path: { type: String, required: true, unique: true },
    image: {
      type: new mongoose.Schema(
        {
          url: { type: String, required: true },
          /** UploadThing key, needed to delete the file later. */
          key: { type: String, required: true },
        },
        { _id: false },
      ),
      required: true,
    },
    isFeatured: { type: Boolean, default: false, required: true },
    /** Shown as "New". Not called isNew because Mongoose reserves that name. */
    isNewlyAdded: { type: Boolean, default: false, required: true },
    /** Left empty when the admin doesn't fill them in. Use categoryMetaTitle() for the fallback. */
    metaTitle: { type: String, default: "", trim: true, maxlength: 70 },
    metaDescription: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { timestamps: true },
);

type Category = InferSchemaType<typeof categorySchema>;

// The dev server keeps compiled models between reloads, so drop the old one to pick up schema changes.
if (process.env.NODE_ENV === "development" && mongoose.models.Category) mongoose.deleteModel("Category");

export const CategoryModel: Model<Category> =
  (mongoose.models.Category as Model<Category> | undefined) ?? mongoose.model<Category>("Category", categorySchema);
