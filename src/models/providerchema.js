import mongoose from "mongoose";

const providerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required:[true,'name required'],
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    phoneHash: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },

    // service info
    profileImage: { type: String, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    bio: { type: String, maxlength: 500 },
    experienceYears: { type: Number, min: 0, default: 0 },
    pricePerHour: { type: Number, min: 0 },
    workImages: [String],

    // verification
    nationalId: { type: String, select: false },
    nationalIdImage: { type: String, select: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },
    rejectionReason: { type: String, default: "" },
    isAvailable: { type: Boolean, default: false },

    // location
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    // rating
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    role: {
      type: String,
      default: "provider",
    },
  },
  { timestamps: true }
);

providerSchema.index({ location: "2dsphere" });

const providermodel = mongoose.model("provider", providerSchema);
export default providermodel;