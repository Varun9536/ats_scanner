import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICandidate extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  resumeFileName: string;
  parsedText: string;
  atsScore: number;
  matchedSkills: string[];
  jobId: mongoose.Types.ObjectId;
  status: "new" | "reviewing" | "shortlisted" | "rejected" | "hired";
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema<ICandidate>(
  {
    name: {
      type: String,
      required: [true, "Candidate name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    resumeUrl: {
      type: String,
      required: [true, "Resume URL is required"],
    },
    resumeFileName: {
      type: String,
      required: true,
    },
    parsedText: {
      type: String,
      default: "",
    },
    atsScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: [true, "Job reference is required"],
    },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "rejected", "hired"],
      default: "new",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
CandidateSchema.index({ jobId: 1, atsScore: -1 });
CandidateSchema.index({ email: 1, jobId: 1 });

const Candidate: Model<ICandidate> =
  mongoose.models.Candidate ??
  mongoose.model<ICandidate>("Candidate", CandidateSchema);

export default Candidate;
