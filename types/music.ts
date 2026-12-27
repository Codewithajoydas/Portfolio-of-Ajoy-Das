export interface UploadedMusicTrack {
  id: string;
  title: string;
  romanizedTitle?: string;
  album: string;
  language: string;
  genre: string;
  theme?: string;
  moods?: string[];
  tempoBpm?: number;
  audioUrl: string;
  audioFormat: string;
  durationSeconds?: number;
  coverImageUrl?: string;
}

export interface MusicLibraryResponse {
  success: boolean;
  songs: UploadedMusicTrack[];
}
