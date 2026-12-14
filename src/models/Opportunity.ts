import mongoose, { Schema, models, model } from "mongoose";

const OpportunitySchema = new Schema(
  {
    title: { type: String, required: true },
    courseTag: { type: String, default: "Research · CSE" },
    category: { type: String, default: "AI & Machine Learning" },
    department: { type: String, default: "ECE" },
    facultyName: { type: String, default: "Faculty Member" },
    facultyEmail: { type: String, default: "" },
    description: { type: String, required: true },
    skills: { type: [String], default: [] },
    deadline: { type: String, default: "Open" },
    seats: { type: Number, default: 2 },
    status: { type: String, enum: ["Active", "Closed"], default: "Active" },
  },
  { timestamps: true }
);

export const Opportunity =
  models.Opportunity || model("Opportunity", OpportunitySchema);