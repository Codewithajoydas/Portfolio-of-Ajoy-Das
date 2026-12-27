import { randomUUID } from "node:crypto";
import { getAuthenticatedUser } from "@/lib/auth";
import cloudinary, { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { connectDB } from "@/lib/connectDb";
import Music from "@/models/music.model";
import { songMetadataSchema } from "@/validators/music.validator";
import { logger } from "@/utils/logger";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_AUDIO_SIZE = 100 * 1024 * 1024;
const MAX_COVER_SIZE = 10 * 1024 * 1024;
const AUDIO_EXTENSIONS = new Set([
  "aac",
  "flac",
  "m4a",
  "mp3",
  "mp4",
  "ogg",
  "wav",
  "webm",
]);
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

function extensionOf(file: File) {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

function textField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function removeUploadedAssets(
  audioPublicId?: string,
  coverPublicId?: string,
) {
  const removals = [
    audioPublicId
      ? cloudinary.uploader.destroy(audioPublicId, { resource_type: "video" })
      : undefined,
    coverPublicId
      ? cloudinary.uploader.destroy(coverPublicId, { resource_type: "image" })
      : undefined,
  ].filter((removal) => removal !== undefined);

  const results = await Promise.allSettled(removals);
  for (const result of results) {
    if (result.status === "rejected") {
      logger.warn(`Failed to remove an uncommitted Cloudinary asset: ${result.reason}`);
    }
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  let audioPublicId: string | undefined;
  let coverPublicId: string | undefined;

  try {
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        { success: false, message: "Cloudinary is not configured on the server." },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio");
    const coverFile = formData.get("coverImage");

    if (!(audioFile instanceof File) || audioFile.size === 0) {
      return NextResponse.json(
        { success: false, message: "Choose an audio file to upload." },
        { status: 400 },
      );
    }
    if (!AUDIO_EXTENSIONS.has(extensionOf(audioFile))) {
      return NextResponse.json(
        { success: false, message: "Use an MP3, M4A, MP4, WAV, OGG, FLAC, AAC, or WebM audio file." },
        { status: 400 },
      );
    }
    if (audioFile.size > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        { success: false, message: "Audio files must be 100 MB or smaller." },
        { status: 413 },
      );
    }
    if (coverFile !== null && !(coverFile instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Cover art must be an image file." },
        { status: 400 },
      );
    }
    if (coverFile instanceof File && coverFile.size > 0) {
      if (!IMAGE_EXTENSIONS.has(extensionOf(coverFile))) {
        return NextResponse.json(
          { success: false, message: "Cover art must be JPG, PNG, or WebP." },
          { status: 400 },
        );
      }
      if (coverFile.size > MAX_COVER_SIZE) {
        return NextResponse.json(
          { success: false, message: "Cover art must be 10 MB or smaller." },
          { status: 413 },
        );
      }
    }

    const tempoValue = textField(formData, "tempoBpm").trim();
    const validation = songMetadataSchema.safeParse({
      title: textField(formData, "title"),
      romanizedTitle: textField(formData, "romanizedTitle"),
      album: textField(formData, "album"),
      language: textField(formData, "language"),
      genre: textField(formData, "genre"),
      theme: textField(formData, "theme"),
      moods: textField(formData, "moods")
        .split(",")
        .map((mood) => mood.trim())
        .filter(Boolean),
      ...(tempoValue ? { tempoBpm: Number(tempoValue) } : {}),
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Check the song details and try again.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const publicId = `${randomUUID()}-${audioFile.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "song"}`;

    const audioUpload = await uploadBufferToCloudinary(
      Buffer.from(await audioFile.arrayBuffer()),
      {
        folder: "portfolio/music/audio",
        resource_type: "video",
        public_id: publicId,
      },
    );
    audioPublicId = audioUpload.public_id;

    let coverUpload:
      | Awaited<ReturnType<typeof uploadBufferToCloudinary>>
      | undefined;
    if (coverFile instanceof File && coverFile.size > 0) {
      coverUpload = await uploadBufferToCloudinary(
        Buffer.from(await coverFile.arrayBuffer()),
        {
          folder: "portfolio/music/covers",
          resource_type: "image",
          public_id: publicId,
        },
      );
      coverPublicId = coverUpload.public_id;
    }

    await connectDB();
    const song = await Music.create({
      ...validation.data,
      audioUrl: audioUpload.secure_url,
      audioPublicId: audioUpload.public_id,
      audioFilename: audioFile.name,
      audioFormat: audioUpload.format,
      durationSeconds: audioUpload.duration,
      ...(coverUpload
        ? {
            coverImageUrl: coverUpload.secure_url,
            coverImagePublicId: coverUpload.public_id,
          }
        : {}),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Song uploaded successfully.",
        song: {
          id: String(song._id),
          title: song.title,
          album: song.album,
          audioUrl: song.audioUrl,
          coverImageUrl: song.coverImageUrl,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    await removeUploadedAssets(audioPublicId, coverPublicId);
    logger.error(`Failed to upload song: ${error}`);

    return NextResponse.json(
      { success: false, message: "Failed to upload song. Please try again." },
      { status: 500 },
    );
  }
}
