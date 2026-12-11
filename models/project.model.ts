import mongoose, { Document, Schema } from "mongoose";
export interface IProject extends Document {
  name: string;
  slug: string;
  youtubeVideoLink: string;
  type:
    | "web-app"
    | "mobile-app"
    | "desktop-app"
    | "cli"
    | "library"
    | "website"
    | "experiment"
    | "open-source";
  role?: string;
  shortDescription: string;
  description?: string;
  githubUrl?: string;
  liveUrl?: string;
  documentationUrl?: string;
  thumbnail?: string;
  banner?: string;
  screenshots: string[];
  techStack: string[];
  category:
    | "javascript"
    | "typescript"
    | "react"
    | "nextjs"
    | "nodejs"
    | "electron"
    | "other";
  status: "planning" | "development" | "completed" | "maintenance" | "archived";
  year: number;
  featured: boolean;
  published: boolean;
  features: string[];
  challenges?: string;
  learnings?: string;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}
const ProjectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 100,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 100,
      lowercase: true,
      trim: true,
      unique: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    youtubeVideoLink: {
      type: String,
      required:true
    },
    type: {
      type: String,
      enum: [
        "web-app",
        "mobile-app",
        "desktop-app",
        "cli",
        "library",
        "website",
        "experiment",
        "open-source",
      ],
      required: true,
    },
    role: {
      type: String,
      maxlength: 100,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 200,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 10000,
      trim: true,
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    liveUrl: {
      type: String,
      trim: true,
    },
    documentationUrl: {
      type: String,
      trim: true,
    },
    thumbnail: {
      type: String,
      trim: true,
    },
    banner: {
      type: String,
      trim: true,
    },
    screenshots: {
      type: [String],
      default: [],
    },
    techStack: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: [
        "javascript",
        "typescript",
        "react",
        "nextjs",
        "nodejs",
        "electron",
        "other",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["planning", "development", "completed", "maintenance", "archived"],
      required: true,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
      validate: {
        validator: Number.isInteger,
        message: "Year must be an integer",
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    features: {
      type: [String],
      default: [],
    },
    challenges: {
      type: String,
      maxlength: 10000,
      trim: true,
    },
    learnings: {
      type: String,
      maxlength: 10000,
      trim: true,
    },
    seoTitle: {
      type: String,
      maxlength: 60,
      trim: true,
    },
    seoDescription: {
      type: String,
      maxlength: 160,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);
const Project =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
export default Project;
