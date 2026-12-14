import mongoose, { Schema, models, model } from "mongoose";

const ApplicationSchema = new Schema(
  {
    opportunityId: { type: String, required: true },
    opportunityTitle: { type: String, required: true },
    studentName: { type: String, required: true },
    studentId: { type: String, required: true },
    studentEmail: { type: String, required: true },
    cgpa: { type: String, default: "3.50" },
    skills: { type: [String], default: [] },
    matchScore: { type: Number, default: 85 },
    sop: { type: String, required: true },
    cvFileName: { type: String, default: "" },
    cvDataUrl: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Shortlisted", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export const Application =
  models.Application || model("Application", ApplicationSchema);