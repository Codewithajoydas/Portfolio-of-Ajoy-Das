"use client";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type {
    MusicLibraryResponse,
    UploadedMusicTrack,
} from "@/types/music";
import {
    Check,
    Copy,
    EllipsisVertical,
    FileText,
    Heart,
    ListEnd,
    Pause,
    Play,
    Repeat,
    Repeat1,
    Search,
    Shuffle,
    SkipBack,
    SkipForward,
    Volume2,
    VolumeX,
    X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

interface Song {
    id?: string;
    title: string;
    romanized_title?: string;
    album: string;
    language: string;
    genre: string;
    tempo_bpm: number;
    duration_seconds: number;
    duration_formatted: string;
    mood: string[];
    theme: string;
    vocals: {
        lead: string;
        backing: string;
    };
    instrumentation: string[];
    structure: {
        section: string;
        start_seconds: number;
        type: string;
    }[];
    lyrics: Record<string, string[]>;
    thumbnail: {
        aspect_ratio: string;
        size_label: string;
        resolution_px: string;
        format: string;
    };
    audio_file: {
        filename: string;
        format: string;
    };
    audioUrl?: string;
    coverImageUrl?: string;
}

type RepeatMode = "off" | "all" | "one";

const CATEGORIES = ["All", "Lofi", "Rock", "Joyful", "Folk", "Romantic"];

const songKey = (song: Song) => song.id ?? song.audio_file.filename;

const getThumbnailPath = (song: Song) => {
    if (song.coverImageUrl) return song.coverImageUrl;
    if (song.id) return "/audio/music1.png";
    const baseName = song.audio_file.filename.replace(/\.[^/.]+$/, "");
    return `/audio/${baseName}.png`;
};

const getAudioPath = (song: Song) =>
    song.audioUrl ?? `/audio/${song.audio_file.filename}`;

const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const normalizeUploadedSong = (song: UploadedMusicTrack): Song => {
    const duration = Number.isFinite(song.durationSeconds)
        ? Math.max(0, song.durationSeconds ?? 0)
        : 0;
    return {
        id: song.id,
        title: song.title,
        romanized_title: song.romanizedTitle || song.title,
        album: song.album,
        language: song.language,
        genre: song.genre,
        tempo_bpm: song.tempoBpm ?? 0,
        duration_seconds: duration,
        duration_formatted: duration ? formatTime(duration) : "",
        mood: song.moods ?? [],
        theme: song.theme ?? "",
        vocals: { lead: "", backing: "" },
        instrumentation: [],
        structure: [],
        lyrics: {},
        thumbnail: {
            aspect_ratio: "1:1",
            size_label: "Square",
            resolution_px: "",
            format: "",
        },
        audio_file: {
            filename: `${song.id}.${song.audioFormat || "audio"}`,
            format: song.audioFormat,
        },
        audioUrl: song.audioUrl,
        coverImageUrl: song.coverImageUrl,
    };
};

const extractDominantColor = (
    imageSrc: string,
): Promise<[number, number, number]> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) return resolve([99, 102, 241]);
                canvas.width = 40;
                canvas.height = 40;
                ctx.drawImage(img, 0, 0, 40, 40);
                const data = ctx.getImageData(0, 0, 40, 40).data;

                let r = 0,
                    g = 0,
                    b = 0,
                    count = 0;

                for (let i = 0; i < data.length; i += 4) {
                    const pr = data[i];
                    const pg = data[i + 1];
                    const pb = data[i + 2];
                    const brightness = (pr + pg + pb) / 3;
                    if (brightness > 25 && brightness < 230) {
                        r += pr;
                        g += pg;
                        b += pb;
                        count++;
                    }
                }

                if (count === 0) return resolve([99, 102, 241]);
                resolve([
                    Math.round(r / count),
                    Math.round(g / count),
                    Math.round(b / count),
                ]);
            } catch {
                resolve([99, 102, 241]);
            }
        };
        img.onerror = () => resolve([99, 102, 241]);
        img.src = imageSrc;
    });
};

export default function Music() {
    const [songs, setSongs] = useState<Song[]>([]);
    const [loadingSongs, setLoadingSongs] = useState(true);
    const [songLoadMessage, setSongLoadMessage] = useState<string | null>(null);
    const [currentIndex, setCurrentIndex] = useState<number>(0);
    const [selectedCategory, setSelectedCategory] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [currentTime, setCurrentTime] = useState<number>(0);
    const [duration, setDuration] = useState<number>(0);
    const [isSeeking, setIsSeeking] = useState<boolean>(false);

    // Extra playback features
    const [volume, setVolume] = useState<number>(0.8);
    const [isMuted, setIsMuted] = useState<boolean>(false);
    const [isShuffle, setIsShuffle] = useState<boolean>(false);
    const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
    const [likedSongs, setLikedSongs] = useState<Record<string, boolean>>({});
    const [upNextQueue, setUpNextQueue] = useState<number[]>([]);

    // UI states
    const [bgColor, setBgColor] = useState<[number, number, number]>([
        99, 102, 241,
    ]);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [infoSong, setInfoSong] = useState<Song | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        let cancelled = false;
        const getSongs = async () => {
            const [staticResult, uploadedResult] = await Promise.allSettled([
                fetch("/musics.json").then(async (response) => {
                    if (!response.ok) {
                        throw new Error("Failed to load built-in songs.");
                    }
                    return (await response.json()) as Song[];
                }),
                fetch("/api/music", { cache: "no-store" }).then(
                    async (response) => {
                        if (!response.ok) {
                            throw new Error("Failed to load uploaded songs.");
                        }
                        const payload =
                            (await response.json()) as MusicLibraryResponse;
                        if (
                            !payload.success ||
                            !Array.isArray(payload.songs)
                        ) {
                            throw new Error("Invalid music API response.");
                        }
                        return payload.songs.map(normalizeUploadedSong);
                    },
                ),
            ]);

            if (cancelled) return;

            const staticSongs =
                staticResult.status === "fulfilled" ? staticResult.value : [];
            const uploadedSongs =
                uploadedResult.status === "fulfilled"
                    ? uploadedResult.value
                    : [];
            setSongs([...uploadedSongs, ...staticSongs]);

            if (
                staticResult.status === "rejected" &&
                uploadedResult.status === "rejected"
            ) {
                console.error("Failed to load music library:", {
                    static: staticResult.reason,
                    uploaded: uploadedResult.reason,
                });
                setSongLoadMessage("Unable to load the music library.");
            } else if (uploadedResult.status === "rejected") {
                console.error(
                    "Failed to load uploaded songs:",
                    uploadedResult.reason,
                );
                setSongLoadMessage(
                    "Uploaded songs could not be loaded. Showing built-in tracks.",
                );
            } else if (staticResult.status === "rejected") {
                console.error(
                    "Failed to load built-in songs:",
                    staticResult.reason,
                );
                setSongLoadMessage(
                    "Built-in songs could not be loaded. Showing uploaded tracks.",
                );
            }
            setLoadingSongs(false);
        };
        void getSongs();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        window.addEventListener("click", handleClickOutside);
        return () => window.removeEventListener("click", handleClickOutside);
    }, []);

    const filteredSongs = useMemo(() => {
        return songs.filter((song) => {
            const matchesCategory =
                selectedCategory === "All" ||
                song.genre
                    .toLowerCase()
                    .includes(selectedCategory.toLowerCase()) ||
                song.mood.some((m) =>
                    m.toLowerCase().includes(selectedCategory.toLowerCase()),
                );

            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                song.title.toLowerCase().includes(q) ||
                song.album.toLowerCase().includes(q) ||
                song.theme.toLowerCase().includes(q);

            return matchesCategory && matchesSearch;
        });
    }, [songs, selectedCategory, searchQuery]);

    const currentSong = songs[currentIndex] || null;

    useEffect(() => {
        if (!currentSong) return;
        const thumbUrl = getThumbnailPath(currentSong);
        extractDominantColor(thumbUrl).then(setBgColor);
    }, [currentSong]);

    useEffect(() => {
        if (!audioRef.current || !currentSong) return;
        audioRef.current.load();
        setCurrentTime(0);
        if (isPlaying) {
            audioRef.current.play().catch((err) => {
                console.warn("Playback prevented:", err);
                setIsPlaying(false);
            });
        }
    }, [currentIndex, currentSong]);

    useEffect(() => {
        if (!audioRef.current) return;
        audioRef.current.volume = isMuted ? 0 : volume;
    }, [volume, isMuted]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                document.activeElement?.tagName === "INPUT" ||
                document.activeElement?.tagName === "TEXTAREA"
            ) {
                return;
            }
            if (e.code === "Space") {
                e.preventDefault();
                // eslint-disable-next-line react-hooks/immutability
                togglePlay();
            } else if (e.code === "ArrowRight" && audioRef.current) {
                const newTime = Math.min(
                    audioRef.current.currentTime + 5,
                    duration || currentSong?.duration_seconds || 0,
                );
                audioRef.current.currentTime = newTime;
                setCurrentTime(newTime);
            } else if (e.code === "ArrowLeft" && audioRef.current) {
                const newTime = Math.max(audioRef.current.currentTime - 5, 0);
                audioRef.current.currentTime = newTime;
                setCurrentTime(newTime);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    const currentSection = useMemo(() => {
        if (!currentSong?.structure?.length) return null;
        let active = currentSong.structure[0];
        for (const sec of currentSong.structure) {
            if (currentTime >= sec.start_seconds) {
                active = sec;
            } else {
                break;
            }
        }
        return active;
    }, [currentSong, currentTime]);

    const togglePlay = () => {
        if (!audioRef.current || !currentSong) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current
                .play()
                .then(() => setIsPlaying(true))
                .catch((err) => console.warn("Playback error:", err));
        }
    };

    const handleNext = () => {
        if (songs.length === 0) return;

        if (upNextQueue.length > 0) {
            const [nextIdx, ...rest] = upNextQueue;
            setUpNextQueue(rest);
            setCurrentIndex(nextIdx);
            setIsPlaying(true);
            return;
        }

        if (isShuffle && songs.length > 1) {
            let nextIdx = currentIndex;
            while (nextIdx === currentIndex) {
                nextIdx = Math.floor(Math.random() * songs.length);
            }
            setCurrentIndex(nextIdx);
            setIsPlaying(true);
            return;
        }

        if (currentIndex === songs.length - 1 && repeatMode === "off") {
            setIsPlaying(false);
            return;
        }

        setCurrentIndex((prev) => (prev + 1) % songs.length);
        setIsPlaying(true);
    };

    const handlePrev = () => {
        if (songs.length === 0) return;
        if (audioRef.current && audioRef.current.currentTime > 3) {
            audioRef.current.currentTime = 0;
            setCurrentTime(0);
            return;
        }
        setCurrentIndex((prev) => (prev - 1 + songs.length) % songs.length);
        setIsPlaying(true);
    };

    const handleEnded = () => {
        if (repeatMode === "one" && audioRef.current) {
            audioRef.current.currentTime = 0;
            setCurrentTime(0);
            audioRef.current.play().catch(() => {});
            return;
        }
        handleNext();
    };

    const handleSelectSong = (song: Song) => {
        const indexInAll = songs.findIndex(
            (s) => songKey(s) === songKey(song),
        );
        if (indexInAll !== -1) {
            if (indexInAll === currentIndex) {
                togglePlay();
            } else {
                setCurrentIndex(indexInAll);
                setIsPlaying(true);
            }
        }
    };

    const handleSeekInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTime = Number(e.target.value);
        setIsSeeking(true);
        setCurrentTime(newTime);
    };

    const handleSeekEnd = () => {
        if (audioRef.current) {
            audioRef.current.currentTime = currentTime;
        }
        setIsSeeking(false);
    };

    const toggleLike = (filename: string) => {
        setLikedSongs((prev) => ({ ...prev, [filename]: !prev[filename] }));
    };

    const handlePlayNext = (song: Song) => {
        const idx = songs.findIndex(
            (s) => songKey(s) === songKey(song),
        );
        if (idx !== -1) {
            setUpNextQueue((prev) => [idx, ...prev.filter((i) => i !== idx)]);
        }
        setOpenMenuId(null);
    };

    const handleCopyTitle = async (song: Song) => {
        try {
            await navigator.clipboard.writeText(
                `${song.title} — ${song.album}`,
            );
            setCopiedId(songKey(song));
            setTimeout(() => setCopiedId(null), 1500);
        } catch (err) {
            console.warn("Clipboard failed:", err);
        }
    };

    const cycleRepeat = () => {
        setRepeatMode((prev) =>
            prev === "off" ? "all" : prev === "all" ? "one" : "off",
        );
    };

    const activeDuration = duration || currentSong?.duration_seconds || 0;
    const [r, g, b] = bgColor;

    return (
        <section className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 px-4 py-16 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-24">
            <div className="mx-auto w-full max-w-7xl flex flex-col justify-between gap-8 lg:flex-row lg:gap-12">
                {/* Hidden Audio Element */}
                {currentSong && (
                    <audio
                        ref={audioRef}
                        src={getAudioPath(currentSong)}
                        onTimeUpdate={(e) => {
                            if (!isSeeking) {
                                setCurrentTime(e.currentTarget.currentTime);
                            }
                        }}
                        onLoadedMetadata={(e) =>
                            setDuration(e.currentTarget.duration)
                        }
                        onEnded={handleEnded}
                    />
                )}

                {/* Music Player with Dynamic Thumbnail Gradient Background */}
                <div
                    className="flex-1 rounded-2xl p-6 sm:p-8 transition-all duration-700 flex flex-col justify-between"
                    style={{
                        background: `radial-gradient(circle at top center, rgba(${r}, ${g}, ${b}, 0.45) 0%, rgba(${r}, ${g}, ${b}, 0.14) 50%, rgba(15, 15, 20, 0.04) 100%)`,
                    }}
                >
                    {/* Thumbnail */}
                    <div className="px-4 sm:px-10 lg:px-16 pb-6 pt-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={
                                currentSong
                                    ? getThumbnailPath(currentSong)
                                    : "/audio/music1.png"
                            }
                            alt={currentSong?.title || "Song thumbnail"}
                            className="w-full aspect-square object-cover rounded-xl shadow-2xl transition-transform duration-500"
                            style={{
                                transform: isPlaying
                                    ? "scale(1.02)"
                                    : "scale(1)",
                            }}
                        />
                    </div>

                    {/* Music Controller */}
                    <div className="w-full gap-4 flex flex-col">
                        {/* Title, Like & Current Section */}
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <h1 className="text-2xl font-bold truncate">
                                    {currentSong?.title || "No song selected"}
                                </h1>
                                <p className="text-muted-foreground text-xs truncate mt-0.5">
                                    {currentSong
                                        ? `${currentSong.album} • ${currentSong.language} • ${currentSong.genre}`
                                        : "@codewithajoydas"}
                                </p>
                                {currentSection && (
                                    <span className="inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full bg-secondary/80 text-foreground/80">
                                        Now: {currentSection.section} (
                                        {currentSection.type})
                                    </span>
                                )}
                            </div>
                            {currentSong && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full shrink-0"
                                    onClick={() =>
                                        toggleLike(
                                            songKey(currentSong),
                                        )
                                    }
                                    title="Like song"
                                >
                                    <Heart
                                        className={`w-5 h-5 ${
                                            likedSongs[
                                                songKey(currentSong)
                                            ]
                                                ? "fill-red-500 text-red-500"
                                                : ""
                                        }`}
                                    />
                                </Button>
                            )}
                        </div>

                        {/* Progress Bar (Working Drag & Click Seek Slider) */}
                        <div className="space-y-1.5">
                            <input
                                type="range"
                                min={0}
                                max={activeDuration > 0 ? activeDuration : 100}
                                step={0.1}
                                value={currentTime}
                                disabled={!currentSong}
                                onChange={handleSeekInput}
                                onMouseUp={handleSeekEnd}
                                onTouchEnd={handleSeekEnd}
                                className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary disabled:opacity-50"
                            />
                            <div className="flex justify-between items-center text-xs text-muted-foreground tabular-nums">
                                <span>{formatTime(currentTime)}</span>
                                <span>
                                    {currentSong?.duration_formatted ||
                                        formatTime(activeDuration)}
                                </span>
                            </div>
                        </div>

                        {/* Playback Controls */}
                        <div className="flex justify-between items-center">
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-full ${
                                    isShuffle
                                        ? "text-primary bg-primary/10"
                                        : ""
                                }`}
                                onClick={() => setIsShuffle((prev) => !prev)}
                                title="Shuffle"
                            >
                                <Shuffle className="w-4 h-4" />
                            </Button>

                            <div className="flex gap-3 items-center">
                                <Button
                                    className="rounded-full"
                                    variant="ghost"
                                    size="icon"
                                    onClick={handlePrev}
                                    disabled={songs.length === 0}
                                >
                                    <SkipBack />
                                </Button>
                                <Button
                                    className="play rounded-full w-[52px] h-[52px] shadow-lg"
                                    onClick={togglePlay}
                                    disabled={!currentSong}
                                >
                                    {isPlaying ? <Pause /> : <Play />}
                                </Button>
                                <Button
                                    className="rounded-full"
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleNext}
                                    disabled={songs.length === 0}
                                >
                                    <SkipForward />
                                </Button>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-full ${
                                    repeatMode !== "off"
                                        ? "text-primary bg-primary/10"
                                        : ""
                                }`}
                                onClick={cycleRepeat}
                                title={`Repeat: ${repeatMode}`}
                            >
                                {repeatMode === "one" ? (
                                    <Repeat1 className="w-4 h-4" />
                                ) : (
                                    <Repeat className="w-4 h-4" />
                                )}
                            </Button>
                        </div>

                        {/* Volume & Lyrics Quick Action */}
                        <div className="flex items-center justify-between gap-4 pt-1">
                            <div className="flex items-center gap-2 flex-1 max-w-[180px]">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full w-8 h-8 shrink-0"
                                    onClick={() => setIsMuted((prev) => !prev)}
                                >
                                    {isMuted || volume === 0 ? (
                                        <VolumeX className="w-4 h-4" />
                                    ) : (
                                        <Volume2 className="w-4 h-4" />
                                    )}
                                </Button>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={1}
                                    value={
                                        isMuted ? 0 : Math.round(volume * 100)
                                    }
                                    onChange={(e) => {
                                        const v = Number(e.target.value);
                                        setIsMuted(v === 0);
                                        setVolume(v / 100);
                                    }}
                                    className="w-full h-1.5 bg-primary rounded-lg appearance-none cursor-pointer accent-sidebar-accent-foreground"
                                />
                            </div>

                            {currentSong && (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="gap-1.5 text-xs"
                                    onClick={() => setInfoSong(currentSong)}
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    Lyrics & Info
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Playlist Panel */}
                <div className="flex-1 min-w-0 flex flex-col">
                    {/* Search Input */}
                    <div className="relative mb-3">
                        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search songs, albums, or themes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>
                    {songLoadMessage && (
                        <p
                            role="status"
                            className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-muted-foreground"
                        >
                            {songLoadMessage}
                        </p>
                    )}

                    {/* Category Chips */}
                    <div className="flex flex-nowrap overflow-x-auto gap-2 w-full min-w-0 pb-1">
                        {CATEGORIES.map((item) => (
                            <Button
                                key={item}
                                size="sm"
                                variant={
                                    selectedCategory === item
                                        ? "default"
                                        : "secondary"
                                }
                                onClick={() => setSelectedCategory(item)}
                                className="shrink-0 whitespace-nowrap"
                            >
                                {item}
                            </Button>
                        ))}
                    </div>

                    <Separator className="my-3" />

                    {/* Up Next Queue Badge */}
                    {upNextQueue.length > 0 && (
                        <div className="text-xs text-muted-foreground mb-2 px-1">
                            {upNextQueue.length} song(s) queued to play next
                        </div>
                    )}

                    {/* Song List */}
                    <div className="flex flex-col gap-2 lg:h-[460px] h-auto overflow-y-auto pr-1">
                        {filteredSongs.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-8 text-center">
                                {loadingSongs
                                    ? "Loading songs..."
                                    : songLoadMessage
                                      ? "No songs are available right now."
                                      : "No songs match your search or category."}
                            </p>
                        ) : (
                            filteredSongs.map((song) => {
                                const filename = songKey(song);
                                const isActive =
                                    currentSong !== null &&
                                    songKey(currentSong) === filename;
                                const isMenuOpen = openMenuId === filename;
                                const isLiked = !!likedSongs[filename];

                                return (
                                    <div
                                        key={filename}
                                        onClick={() => handleSelectSong(song)}
                                        className={`relative flex justify-between items-center p-2 rounded-lg cursor-pointer transition-colors ${
                                            isActive
                                                ? "bg-secondary"
                                                : "hover:bg-secondary/50"
                                        }`}
                                    >
                                        <div className="flex gap-3 items-center min-w-0 flex-1">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={getThumbnailPath(song)}
                                                alt={song.title}
                                                className="w-10 h-10 rounded-full object-cover shrink-0"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={`text-sm font-medium truncate ${
                                                        isActive
                                                            ? "text-primary"
                                                            : ""
                                                    }`}
                                                >
                                                    {song.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {song.theme}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0 pl-2">
                                            <span className="text-xs text-muted-foreground tabular-nums mr-1">
                                                {song.duration_formatted}
                                            </span>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenMenuId(
                                                        isMenuOpen
                                                            ? null
                                                            : filename,
                                                    );
                                                }}
                                            >
                                                <EllipsisVertical className="w-4 h-4" />
                                            </Button>
                                        </div>

                                        {isMenuOpen && (
                                            <div
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                                className="absolute right-2 top-12 z-30 w-48 rounded-lg border bg-popover p-1.5 shadow-xl text-sm"
                                            >
                                                <button
                                                    onClick={() => {
                                                        handleSelectSong(song);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-secondary text-left"
                                                >
                                                    {isActive && isPlaying ? (
                                                        <>
                                                            <Pause className="w-4 h-4" />
                                                            Pause
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Play className="w-4 h-4" />
                                                            Play Now
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handlePlayNext(song)
                                                    }
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-secondary text-left"
                                                >
                                                    <ListEnd className="w-4 h-4" />
                                                    Play Next
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        toggleLike(filename);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-secondary text-left"
                                                >
                                                    <Heart
                                                        className={`w-4 h-4 ${
                                                            isLiked
                                                                ? "fill-red-500 text-red-500"
                                                                : ""
                                                        }`}
                                                    />
                                                    {isLiked
                                                        ? "Remove Like"
                                                        : "Like Song"}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setInfoSong(song);
                                                        setOpenMenuId(null);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-secondary text-left"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                    Lyrics & Info
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleCopyTitle(song)
                                                    }
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-secondary text-left"
                                                >
                                                    {copiedId === filename ? (
                                                        <>
                                                            <Check className="w-4 h-4 text-green-500" />
                                                            Copied!
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="w-4 h-4" />
                                                            Copy Title
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <p className="text-muted-foreground text-xs pt-3">
                        All songs are AI-generated. • Tip: Space to play/pause,
                        ←/→ to seek.
                    </p>
                </div>

                {/* Lyrics & Song Info Modal */}
                {infoSong && (
                    <div
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setInfoSong(null)}
                    >
                        <div
                            className="bg-background border rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-bold">
                                        {infoSong.title}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {infoSong.album} • {infoSong.language} •{" "}
                                        {infoSong.tempo_bpm} BPM
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setInfoSong(null)}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {infoSong.mood.map((m) => (
                                    <span
                                        key={m}
                                        className="text-xs px-2.5 py-0.5 rounded-full bg-secondary"
                                    >
                                        {m}
                                    </span>
                                ))}
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {infoSong.theme}
                            </p>

                            <Separator />

                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold">
                                    Lyrics
                                </h3>
                                {Object.keys(infoSong.lyrics).length > 0 ? (
                                    Object.entries(infoSong.lyrics).map(
                                        ([section, lines]) => (
                                            <div
                                                key={section}
                                                className="space-y-1"
                                            >
                                                <p className="text-xs uppercase tracking-wider text-primary font-semibold">
                                                    {section.replace(/_/g, " ")}
                                                </p>
                                                {lines.map((line, i) => (
                                                    <p
                                                        key={i}
                                                        className="text-sm leading-relaxed"
                                                    >
                                                        {line}
                                                    </p>
                                                ))}
                                            </div>
                                        ),
                                    )
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No lyrics have been added for this song.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}