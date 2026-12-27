import { z } from "zod";

export const songMetadataSchema = z.object({
  title: z.string().trim().min(1, "Song title is required").max(120),
  romanizedTitle: z.string().trim().max(120).optional().default(""),
  album: z.string().trim().min(1, "Album is required").max(120),
  language: z.string().trim().min(1, "Language is required").max(80),
  genre: z.string().trim().min(1, "Genre is required").max(120),
  theme: z.string().trim().max(1000).optional().default(""),
  moods: z.array(z.string().trim().min(1)).max(10).default([]),
  tempoBpm: z.number().int().min(1).max(300).optional(),
});

export type SongMetadata = z.infer<typeof songMetadataSchema>;
