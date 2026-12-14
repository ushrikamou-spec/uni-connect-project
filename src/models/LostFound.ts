import mongoose, { Schema, models, model } from "mongoose";

const LostFoundSchema = new Schema(
  {
    type: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ["ID Card", "Electronics", "Wallet/Bag", "Books/Notes", "Other"],
      default: "Other",
    },
    location: { type: String, required: true },
    date: { type: String, required: true },
    description: { type: String, required: true },
    reporterName: { type: String, required: true },
    reporterId: { type: String, required: true },
    contactInfo: { type: String, required: true },
    ownerUserId: { type: String, default: "" },
    ownerRole: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Open", "Claimed", "Handed Over to NSU Office", "Resolved"],
      default: "Open",
    },
    officeLocation: { type: String, default: "" },
    handedOverAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const LostFound =
  models.LostFound || model("LostFound", LostFoundSchema);