import { connectDB } from "@/lib/connectDb";
import Music from "@/models/music.model";
import type {
  MusicLibraryResponse,
  UploadedMusicTrack,
} from "@/types/music";
import { logger } from "@/utils/logger";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const tracks = await Music.find({})
      .select(
        "title romanizedTitle album language genre theme moods tempoBpm audioUrl audioFormat durationSeconds coverImageUrl",
      )
      .sort({ createdAt: -1 })
      .lean();

    const songs: UploadedMusicTrack[] = tracks.map((track) => ({
      id: String(track._id),
      title: track.title,
      romanizedTitle: track.romanizedTitle,
      album: track.album,
      language: track.language,
      genre: track.genre,
      theme: track.theme,
      moods: track.moods,
      tempoBpm: track.tempoBpm,
      audioUrl: track.audioUrl,
      audioFormat: track.audioFormat,
      durationSeconds: track.durationSeconds,
      coverImageUrl: track.coverImageUrl,
    }));

    return NextResponse.json<MusicLibraryResponse>({
      success: true,
      songs,
    });
  } catch (error) {
    logger.error(`Failed to load music library: ${error}`);
    return NextResponse.json(
      { success: false, message: "Unable to load uploaded songs." },
      { status: 500 },
    );
  }
}
