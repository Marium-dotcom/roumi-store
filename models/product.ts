import mongoose, { type InferSchemaType, type Model } from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    /** UploadThing key, needed to delete the file later. */
    key: { type: String, required: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    /** Made from the name when it is created, and kept after that so shared links go on working. */
    slug: { type: String, unique: true, sparse: true },
    /** The deepest category it belongs to. It also counts as part of every category above. */
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    /** What the customer pays, in EGP. */
    price: { type: Number, required: true, min: 0 },
    /** Price before the discount, or null when it isn't on offer. */
    originalPrice: { type: Number, default: null, min: 0 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    image: { type: imageSchema, required: true },
    /** Pieces left. Null when the colors have their own stock. */
    stock: { type: Number, default: null, min: 0 },
    /** Shades of the same product. Empty when it comes in one color. */
    colors: [
      {
        /** Empty when it uses the product's name. */
        name: { type: String, default: "", trim: true, maxlength: 40 },
        hex: { type: String, required: true, match: /^#[0-9a-f]{6}$/ },
        /** Null when it uses the product's own picture. */
        image: { type: imageSchema, default: null },
        /** Null when it costs the same as the product. Read both prices with colorPricing(). */
        price: { type: Number, default: null, min: 0 },
        originalPrice: { type: Number, default: null, min: 0 },
        /** Empty when it uses the product's description. */
        description: { type: String, default: "", trim: true, maxlength: 500 },
        stock: { type: Number, default: null, min: 0 },
      },
    ],
    isBestseller: { type: Boolean, default: false, required: true },
    /** Shown as "New". Not called isNew because Mongoose reserves that name. */
    isNewlyAdded: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

type Product = InferSchemaType<typeof productSchema>;

// The dev server keeps compiled models between reloads, so drop the old one to pick up schema changes.
if (process.env.NODE_ENV === "development" && mongoose.models.Product) mongoose.deleteModel("Product");

export const ProductModel: Model<Product> =
  (mongoose.models.Product as Model<Product> | undefined) ?? mongoose.model<Product>("Product", productSchema);
