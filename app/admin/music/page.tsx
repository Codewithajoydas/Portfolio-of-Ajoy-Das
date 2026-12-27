"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AudioLines,
  CheckCircle2,
  FileJson,
  ImagePlus,
  Loader2,
  Music2,
  Upload,
} from "lucide-react";
import {
  songMetadataSchema,
  type SongMetadata,
} from "@/validators/music.validator";

type UploadResponse = {
  success?: boolean;
  message?: string;
};

type JsonSongRecord = Record<string, unknown>;

type JsonImportRow = {
  index: number;
  title: string;
  metadata: SongMetadata | null;
  audioFile: File | null;
  coverImage: File | null;
  uploaded: boolean;
  errors: string[];
  warnings: string[];
};

const MAX_JSON_SIZE = 2 * 1024 * 1024;
const MAX_JSON_SONGS = 50;

function formatFileSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isRecord(value: unknown): value is JsonSongRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fileNameFrom(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") return null;
  return value.trim().split(/[\\/]/).pop()?.toLowerCase() || null;
}

function getImportRows(
  records: unknown[],
  audioFiles: File[],
  coverFiles: File[],
  uploadedIndexes: Set<number>,
): JsonImportRow[] {
  const audioByName = new Map(
    audioFiles.map((file) => [file.name.toLowerCase(), file]),
  );
  const coversByName = new Map(
    coverFiles.map((file) => [file.name.toLowerCase(), file]),
  );

  return records.map((value, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!isRecord(value)) {
      return {
        index,
        title: `Song ${index + 1}`,
        metadata: null,
        audioFile: null,
        coverImage: null,
        uploaded: uploadedIndexes.has(index),
        errors: ["Each JSON song must be an object."],
        warnings,
      };
    }

    const nestedAudio = isRecord(value.audio_file)
      ? value.audio_file.filename
      : value.audio_file;
    const audioReference = isRecord(value.audioFile)
      ? value.audioFile.filename
      : value.audioFile ?? value.audio ?? nestedAudio;
    const audioName = fileNameFrom(audioReference);
    const audioFile = audioName ? audioByName.get(audioName) ?? null : null;
    if (!audioName) {
      errors.push("Add audioFile or audio_file.filename to this song.");
    } else if (!audioFile) {
      errors.push(`Select the matching audio file: ${audioName}`);
    }

    const nestedThumbnail = isRecord(value.thumbnail)
      ? value.thumbnail.filename
      : undefined;
    const coverReference =
      value.coverImageFile ?? value.cover_image ?? value.coverImage ?? nestedThumbnail;
    const coverName = fileNameFrom(
      isRecord(coverReference) ? coverReference.filename : coverReference,
    );
    const coverImage = coverName ? coversByName.get(coverName) ?? null : null;
    if (coverName && !coverImage) {
      warnings.push(`Optional cover file not selected: ${coverName}`);
    }

    const rawMoods = value.moods ?? value.mood ?? [];
    const moods =
      typeof rawMoods === "string"
        ? rawMoods.split(",").map((mood) => mood.trim()).filter(Boolean)
        : rawMoods;
    const rawTempo = value.tempoBpm ?? value.tempo_bpm;
    const tempoBpm =
      rawTempo === undefined || rawTempo === null || rawTempo === ""
        ? undefined
        : typeof rawTempo === "number" || typeof rawTempo === "string"
          ? Number(rawTempo)
          : Number.NaN;
    const validation = songMetadataSchema.safeParse({
      title: value.title,
      romanizedTitle: value.romanizedTitle ?? value.romanized_title ?? "",
      album: value.album,
      language: value.language,
      genre: value.genre,
      theme: value.theme ?? "",
      moods,
      ...(tempoBpm === undefined ? {} : { tempoBpm }),
    });

    if (!validation.success) {
      errors.push(
        ...Object.values(validation.error.flatten().fieldErrors).flatMap(
          (messages) => messages ?? [],
        ),
      );
    }

    return {
      index,
      title: typeof value.title === "string" ? value.title : `Song ${index + 1}`,
      metadata: validation.success ? validation.data : null,
      audioFile,
      coverImage,
      uploaded: uploadedIndexes.has(index),
      errors,
      warnings,
    };
  });
}

export default function AdminMusicPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [jsonFileName, setJsonFileName] = useState("");
  const [jsonRecords, setJsonRecords] = useState<unknown[] | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [readingJson, setReadingJson] = useState(false);
  const [audioFiles, setAudioFiles] = useState<File[]>([]);
  const [coverFiles, setCoverFiles] = useState<File[]>([]);
  const [uploadedIndexes, setUploadedIndexes] = useState<Set<number>>(
    () => new Set(),
  );
  const [importingJson, setImportingJson] = useState(false);
  const [importProgress, setImportProgress] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const importRows = useMemo(
    () =>
      jsonRecords
        ? getImportRows(jsonRecords, audioFiles, coverFiles, uploadedIndexes)
        : [],
    [jsonRecords, audioFiles, coverFiles, uploadedIndexes],
  );
  const canImport =
    importRows.length > 0 &&
    importRows.every(
      (row) => row.metadata !== null && row.audioFile !== null && row.errors.length === 0,
    ) &&
    importRows.some((row) => !row.uploaded);

  async function handleJsonFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    setJsonError(null);
    setImportMessage(null);
    setUploadedIndexes(new Set());
    setJsonRecords(null);
    setJsonFileName(file?.name ?? "");

    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".json")) {
      setJsonError("Choose a .json file.");
      return;
    }
    if (file.size > MAX_JSON_SIZE) {
      setJsonError("JSON metadata files must be 2 MB or smaller.");
      return;
    }

    setReadingJson(true);
    try {
      const contents: unknown = JSON.parse(await file.text());
      const records = Array.isArray(contents)
        ? contents
        : isRecord(contents) && Array.isArray(contents.songs)
          ? contents.songs
          : [contents];
      if (records.length === 0) {
        throw new Error("The JSON file must contain at least one song.");
      }
      if (records.length > MAX_JSON_SONGS) {
        throw new Error(`Import up to ${MAX_JSON_SONGS} songs at a time.`);
      }
      setJsonRecords(records);
    } catch (error) {
      setJsonError(
        error instanceof SyntaxError
          ? "The selected file is not valid JSON."
          : error instanceof Error
            ? error.message
            : "Unable to read the JSON file.",
      );
    } finally {
      setReadingJson(false);
    }
  }

  async function handleJsonImport() {
    if (!canImport || importingJson || uploading || readingJson) return;
    setImportingJson(true);
    setImportMessage(null);

    const pendingRows = importRows.filter((row) => !row.uploaded);
    let succeeded = 0;
    const failures: string[] = [];

    for (const [index, row] of pendingRows.entries()) {
      if (!row.metadata || !row.audioFile) continue;
      setImportProgress(
        `Uploading ${index + 1} of ${pendingRows.length}: ${row.title}`,
      );

      try {
        const formData = new FormData();
        formData.set("title", row.metadata.title);
        formData.set("romanizedTitle", row.metadata.romanizedTitle);
        formData.set("album", row.metadata.album);
        formData.set("language", row.metadata.language);
        formData.set("genre", row.metadata.genre);
        formData.set("theme", row.metadata.theme);
        formData.set("moods", row.metadata.moods.join(", "));
        if (row.metadata.tempoBpm !== undefined) {
          formData.set("tempoBpm", String(row.metadata.tempoBpm));
        }
        formData.set("audio", row.audioFile);
        if (row.coverImage) {
          formData.set("coverImage", row.coverImage);
        }

        const response = await fetch("/api/music/upload", {
          method: "POST",
          body: formData,
        });
        const result = (await response.json()) as UploadResponse;
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Song upload failed.");
        }

        succeeded++;
        setUploadedIndexes((current) => new Set(current).add(row.index));
      } catch (error) {
        failures.push(
          `${row.title}: ${
            error instanceof Error ? error.message : "Upload failed."
          }`,
        );
      }
    }

    setImportProgress(null);
    const alreadyUploaded = importRows.filter((row) => row.uploaded).length;
    const totalSucceeded = alreadyUploaded + succeeded;
    if (failures.length > 0) {
      setImportMessage({
        type: "error",
        text: `Uploaded ${totalSucceeded} of ${importRows.length}. ${failures.join(" ")}`,
      });
    } else {
      setImportMessage({
        type: "success",
        text: `Successfully uploaded ${totalSucceeded} song${totalSucceeded === 1 ? "" : "s"}.`,
      });
    }

    if (failures.length === 0) {
      setJsonRecords(null);
      setJsonFileName("");
      setAudioFiles([]);
      setCoverFiles([]);
      setUploadedIndexes(new Set());
    }
    setImportingJson(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading || importingJson || readingJson) return;
    setUploading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/music/upload", {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      const result = (await response.json()) as UploadResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Song upload failed.");
      }

      setMessage({ type: "success", text: result.message || "Song uploaded." });
      formRef.current?.reset();
      setAudioFile(null);
      setCoverImage(null);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Song upload failed.",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-8">
      <header className="mb-8">
        <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Music2 className="size-5" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Upload a song</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add track details and upload audio and optional cover art to Cloudinary.
        </p>
      </header>

      <section className="mb-8 max-w-4xl rounded-xl border bg-card p-5 md:p-6">
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <FileJson className="size-5 text-primary" />
            <h2 className="font-semibold">Import songs from JSON</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Import one song or a batch of up to {MAX_JSON_SONGS}. Select the
            matching audio files; cover art is optional.
          </p>
        </div>

        <details className="mb-5 rounded-lg border bg-muted/30 px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium">
            JSON format and example
          </summary>
          <div className="mt-3 space-y-2 text-xs text-muted-foreground">
            <p>
              Use one song object, an array of songs, or an object with a{" "}
              <code className="font-mono">songs</code> array. Required fields
              are title, album, language, genre, and an audio filename.
              Filenames must match the files selected below.
            </p>
            <pre className="overflow-x-auto rounded-md bg-background p-3 text-foreground">
              {`{
  "title": "Uth Khada Ho",
  "album": "Manzilon Ka Raasta",
  "language": "Hindi",
  "genre": "Pop-Rock",
  "theme": "An uplifting song about perseverance.",
  "mood": ["Uplifting", "Resilient"],
  "tempo_bpm": 115,
  "audio_file": { "filename": "uth_khada_ho.mp3" },
  "thumbnail": { "filename": "uth_khada_ho.png" }
}`}
            </pre>
            <p>
              Audio may be named with <code className="font-mono">audioFile</code>{" "}
              instead. Cover filenames use{" "}
              <code className="font-mono">coverImageFile</code> or{" "}
              <code className="font-mono">thumbnail.filename</code>.
            </p>
          </div>
        </details>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center transition-colors hover:bg-muted/50">
            <FileJson className="mb-2 size-5 text-primary" />
            <span className="text-sm font-medium">
              {jsonFileName || "Choose metadata JSON"}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              JSON · Up to 2 MB
            </span>
            <input
              type="file"
              accept=".json,application/json"
              disabled={readingJson || importingJson || uploading}
              className="sr-only"
              onChange={(event) => void handleJsonFileChange(event)}
            />
          </label>

          <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center transition-colors hover:bg-muted/50">
            <AudioLines className="mb-2 size-5 text-primary" />
            <span className="text-sm font-medium">
              {audioFiles.length
                ? `${audioFiles.length} audio file${audioFiles.length === 1 ? "" : "s"} selected`
                : "Choose audio files"}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              Multiple files · matched by filename
            </span>
            <input
              type="file"
              multiple
              accept=".aac,.flac,.m4a,.mp3,.mp4,.ogg,.wav,.webm,audio/*"
              disabled={importingJson || uploading}
              className="sr-only"
              onChange={(event) => {
                setAudioFiles(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = "";
                setImportMessage(null);
              }}
            />
          </label>

          <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center transition-colors hover:bg-muted/50">
            <ImagePlus className="mb-2 size-5 text-muted-foreground" />
            <span className="text-sm font-medium">
              {coverFiles.length
                ? `${coverFiles.length} cover image${coverFiles.length === 1 ? "" : "s"} selected`
                : "Choose cover art"}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              Optional · matched by filename
            </span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,image/*"
              disabled={importingJson || uploading}
              className="sr-only"
              onChange={(event) => {
                setCoverFiles(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = "";
                setImportMessage(null);
              }}
            />
          </label>
        </div>

        {jsonError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {jsonError}
          </p>
        )}

        {importRows.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium">
              {importRows.filter((row) => row.metadata && row.audioFile).length}{" "}
              of {importRows.length} songs ready
            </p>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {importRows.map((row) => (
                <div
                  key={row.index}
                  className="rounded-lg border bg-background p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium">{row.title}</span>
                    {row.uploaded && (
                      <span className="shrink-0 text-xs text-primary">
                        Uploaded
                      </span>
                    )}
                  </div>
                  {row.audioFile && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Audio: {row.audioFile.name} (
                      {formatFileSize(row.audioFile.size)})
                      {row.coverImage && ` · Cover: ${row.coverImage.name}`}
                    </p>
                  )}
                  {row.errors.map((error) => (
                    <p
                      key={error}
                      className="mt-1 text-xs text-destructive"
                    >
                      {error}
                    </p>
                  ))}
                  {row.warnings.map((warning) => (
                    <p
                      key={warning}
                      className="mt-1 text-xs text-muted-foreground"
                    >
                      {warning}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {importProgress && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {importProgress}
          </p>
        )}
        {importMessage && (
          <p
            role={importMessage.type === "error" ? "alert" : "status"}
            className={`mt-4 text-sm ${
              importMessage.type === "error"
                ? "text-destructive"
                : "text-primary"
            }`}
          >
            {importMessage.text}
          </p>
        )}

        <button
          type="button"
          disabled={!canImport || readingJson || importingJson || uploading}
          onClick={() => void handleJsonImport()}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {importingJson ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Uploading songs...
            </>
          ) : (
            <>
              <Upload className="size-4" />
              {uploadedIndexes.size > 0
                ? "Retry failed uploads"
                : `Upload ${importRows.length === 1 ? "song" : "songs"}`}
            </>
          )}
        </button>
        <p className="mt-2 text-xs text-muted-foreground">
          Uploads run one at a time. Successful songs are kept marked as
          uploaded, so retrying only resends failed tracks.
        </p>
      </section>

      <h2 className="mb-4 max-w-4xl text-lg font-semibold">
        Or upload one song manually
      </h2>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6"
      >
        <section className="rounded-xl border bg-card p-5 md:p-6">
          <div className="mb-5">
            <h2 className="font-semibold">Track details</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Song title, album, language, and genre are required.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              Song title <span className="text-destructive">*</span>
              <input
                required
                name="title"
                maxLength={120}
                placeholder="e.g. Uth Khada Ho"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Romanized title
              <input
                name="romanizedTitle"
                maxLength={120}
                placeholder="Optional alternate title"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Album <span className="text-destructive">*</span>
              <input
                required
                name="album"
                maxLength={120}
                placeholder="Album name"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Language <span className="text-destructive">*</span>
              <input
                required
                name="language"
                maxLength={80}
                placeholder="e.g. Hindi"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Genre <span className="text-destructive">*</span>
              <input
                required
                name="genre"
                maxLength={120}
                placeholder="e.g. Indie pop"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Tempo (BPM)
              <input
                name="tempoBpm"
                type="number"
                min={1}
                max={300}
                step={1}
                placeholder="Optional"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium sm:col-span-2">
              Moods
              <input
                name="moods"
                placeholder="Comma-separated, e.g. Uplifting, Resilient"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="space-y-2 text-sm font-medium sm:col-span-2">
              Theme or description
              <textarea
                name="theme"
                maxLength={1000}
                rows={3}
                placeholder="What is this song about?"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </div>
        </section>

        <section className="rounded-xl border bg-card p-5 md:p-6">
          <div className="mb-5">
            <h2 className="font-semibold">Song files</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Audio up to 100 MB is required. Cover art is optional.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition-colors hover:bg-muted/50">
              <AudioLines className="mb-3 size-6 text-primary" />
              <span className="text-sm font-medium">
                {audioFile ? audioFile.name : "Choose audio file"}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                {audioFile
                  ? formatFileSize(audioFile.size)
                  : "MP3, M4A, MP4, WAV, OGG, FLAC, AAC, WebM"}
              </span>
              <input
                required
                name="audio"
                type="file"
                accept=".aac,.flac,.m4a,.mp3,.mp4,.ogg,.wav,.webm,audio/*"
                className="sr-only"
                onChange={(event) =>
                  setAudioFile(event.currentTarget.files?.[0] ?? null)
                }
              />
            </label>
            <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition-colors hover:bg-muted/50">
              <ImagePlus className="mb-3 size-6 text-muted-foreground" />
              <span className="text-sm font-medium">
                {coverImage ? coverImage.name : "Add cover art (optional)"}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                {coverImage
                  ? formatFileSize(coverImage.size)
                  : "JPG, PNG, or WebP · Up to 10 MB"}
              </span>
              <input
                name="coverImage"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/*"
                className="sr-only"
                onChange={(event) =>
                  setCoverImage(event.currentTarget.files?.[0] ?? null)
                }
              />
            </label>
          </div>
        </section>

        {message && (
          <div
            role={message.type === "error" ? "alert" : "status"}
            className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
              message.type === "success"
                ? "border-primary/30 bg-primary/5 text-primary"
                : "border-destructive/30 bg-destructive/5 text-destructive"
            }`}
          >
            {message.type === "success" && <CheckCircle2 className="size-4" />}
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading || importingJson || readingJson}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Uploading song...
            </>
          ) : (
            <>
              <Upload className="size-4" />
              Upload song
            </>
          )}
        </button>
      </form>
    </main>
  );
}
