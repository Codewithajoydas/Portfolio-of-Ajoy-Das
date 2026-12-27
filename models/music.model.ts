import mongoose, { type Document, type Model, Schema } from "mongoose";

export interface IMusic extends Document {
  title: string;
  romanizedTitle: string;
  album: string;
  language: string;
  genre: string;
  theme: string;
  moods: string[];
  tempoBpm?: number;
  audioUrl: string;
  audioPublicId: string;
  audioFilename: string;
  audioFormat: string;
  durationSeconds?: number;
  coverImageUrl?: string;
  coverImagePublicId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MusicSchema = new Schema<IMusic>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    romanizedTitle: { type: String, trim: true, maxlength: 120, default: "" },
    album: { type: String, required: true, trim: true, maxlength: 120 },
    language: { type: String, required: true, trim: true, maxlength: 80 },
    genre: { type: String, required: true, trim: true, maxlength: 120 },
    theme: { type: String, trim: true, maxlength: 1000, default: "" },
    moods: { type: [String], default: [] },
    tempoBpm: { type: Number, min: 1, max: 300 },
    audioUrl: { type: String, required: true },
    audioPublicId: { type: String, required: true },
    audioFilename: { type: String, required: true },
    audioFormat: { type: String, required: true },
    durationSeconds: { type: Number, min: 0 },
    coverImageUrl: { type: String },
    coverImagePublicId: { type: String },
  },
  { timestamps: true },
);

const Music: Model<IMusic> =
  mongoose.models.Music || mongoose.model<IMusic>("Music", MusicSchema);

export default Music;
