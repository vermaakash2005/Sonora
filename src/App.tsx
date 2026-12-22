import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Heart,
  ListMusic,
  Music,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Artwork } from './components/Artwork';
import { BottomPlayer } from './components/BottomPlayer';
import { FeaturedHero } from './components/FeaturedHero';
import { PlaylistModal } from './components/PlaylistModal';
import { QueueDrawer } from './components/QueueDrawer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TrackCard } from './components/TrackCard';
import { TrackList } from './components/TrackList';
import { DEFAULT_PLAYLISTS, SAMPLE_TRACKS } from './data/sampleTracks';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { NavSection, Playlist, Track } from './types/music';
import {
  formatTime,
  parseTrackFilename,
  probeAudioDuration,
  validateAudioFile,
} from './utils/formatters';
import {
  loadLocalTracks,
  removeLocalTrackBlob,
  saveLocalTrackBlob,
} from './utils/localMediaStore';
import {
  loadCustomPlaylists,
  loadFavorites,
  loadPlaylistTrackOverrides,
  loadRecentTrackIds,
  saveCustomPlaylists,
  saveFavorites,
  savePlaylistTrackOverrides,
  saveRecentTrackIds,
} from './utils/storage';

interface UploadNotice {
  type: 'success' | 'error';
  message: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function App() {
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    loadRecentTrackIds()
  );
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() =>
    loadCustomPlaylists()
  );
  const [playlistOverrides, setPlaylistOverrides] = useState<
    Record<string, string[]>
  >(() => loadPlaylistTrackOverrides());

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<UploadNotice | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [playlistModalState, setPlaylistModalState] = useState<{
    mode: 'create' | 'add-track';
    track: Track | null;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragCounterRef = useRef(0);

  // Load persisted uploaded audio tracks from IndexedDB on startup
  useEffect(() => {
    let active = true;
    loadLocalTracks().then((loaded) => {
      if (active && loaded.length > 0) {
        setLocalTracks(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Combine sample library and local uploaded tracks
  const allTracks = useMemo(
    () => [...localTracks, ...SAMPLE_TRACKS],
    [localTracks]
  );

  const tracksById = useMemo(() => {
    const map = new Map<string, Track>();
    allTracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [allTracks]);

  // Merge default playlists (with any user edits) + custom playlists
  const allPlaylists = useMemo(() => {
    const defaults = DEFAULT_PLAYLISTS.map((pl) => ({
      ...pl,
      trackIds: (playlistOverrides[pl.id] ?? pl.trackIds).filter((id) =>
        tracksById.has(id)
      ),
    }));
    const customs = customPlaylists.map((pl) => ({
      ...pl,
      trackIds: pl.trackIds.filter((id) => tracksById.has(id)),
    }));
    return [...defaults, ...customs];
  }, [customPlaylists, playlistOverrides, tracksById]);

  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);

  // Persist favorites, recent history, playlists
  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveRecentTrackIds(recentIds);
  }, [recentIds]);

  useEffect(() => {
    saveCustomPlaylists(customPlaylists);
  }, [customPlaylists]);

  useEffect(() => {
    savePlaylistTrackOverrides(playlistOverrides);
  }, [playlistOverrides]);

  // Record recently played whenever playback starts
  const handleTrackStarted = useCallback((trackId: string) => {
    setRecentIds((prev) => {
      const filtered = prev.filter((id) => id !== trackId);
      return [trackId, ...filtered].slice(0, 25);
    });
  }, []);

  const player = useAudioPlayer({
    tracks: allTracks,
    onTrackStarted: handleTrackStarted,
  });

  // Auto-dismiss upload notices after 5s
  useEffect(() => {
    if (!uploadNotice) return;
    const timer = window.setTimeout(() => setUploadNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [uploadNotice]);

  const {
    togglePlayPause,
    nextTrack,
    previousTrack,
    seekRelative,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
  } = player;

  // Keyboard shortcuts for primary playback controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTextInput =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if (isTextInput) return;

      if (e.code === 'Space') {
        if (tag === 'button') return;
        e.preventDefault();
        void togglePlayPause();
      } else if (e.key === 'ArrowRight' && e.shiftKey) {
        e.preventDefault();
        nextTrack();
      } else if (e.key === 'ArrowLeft' && e.shiftKey) {
        e.preventDefault();
        previousTrack();
      } else if (e.key === 'ArrowRight' && target?.getAttribute('role') !== 'slider') {
        e.preventDefault();
        seekRelative(5);
      } else if (e.key === 'ArrowLeft' && target?.getAttribute('role') !== 'slider') {
        e.preventDefault();
        seekRelative(-5);
      } else if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey) {
        toggleMute();
      } else if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey) {
        toggleShuffle();
      } else if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey) {
        cycleRepeatMode();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cycleRepeatMode,
    nextTrack,
    previousTrack,
    seekRelative,
    toggleMute,
    togglePlayPause,
    toggleShuffle,
  ]);

  const toggleFavorite = useCallback((trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [trackId, ...prev]
    );
  }, []);

  // Process uploaded local audio files
  const handleFilesSelected = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      setIsUploading(true);
      const added: Track[] = [];
      const errors: string[] = [];

      const themes = [
        {
          from: '#3B0764',
          via: '#1E1B4B',
          to: '#09090D',
          accent: '#C084FC',
          pattern: 'rings' as const,
        },
        {
          from: '#0C4A6E',
          via: '#1E1B4B',
          to: '#09090D',
          accent: '#38BDF8',
          pattern: 'waves' as const,
        },
        {
          from: '#312E81',
          via: '#0F172A',
          to: '#09090D',
          accent: '#22D3EE',
          pattern: 'prism' as const,
        },
      ];

      for (const file of fileArray) {
        const validation = validateAudioFile(file);
        if (!validation.valid) {
          errors.push(validation.reason ?? `Unsupported file "${file.name}".`);
          continue;
        }

        const objectUrl = URL.createObjectURL(file);
        try {
          const measuredDuration = await probeAudioDuration(objectUrl);
          const { title, artist } = parseTrackFilename(file.name);
          const track: Track = {
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title,
            artist,
            album: 'Uploaded Audio',
            duration: measuredDuration > 0 ? measuredDuration : 0,
            genre: 'Local Audio',
            coverTheme: themes[added.length % themes.length],
            audioSource: 'local',
            audioUrl: objectUrl,
            isLocal: true,
            fileSize: file.size,
            addedAt: Date.now(),
          };
          await saveLocalTrackBlob(track, file);
          added.push(track);
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          errors.push(
            err instanceof Error
              ? `"${file.name}": ${err.message}`
              : `Could not import "${file.name}".`
          );
        }
      }

      if (added.length > 0) {
        setLocalTracks((prev) => [...added, ...prev]);
        setUploadNotice({
          type: errors.length > 0 ? 'error' : 'success',
          message:
            errors.length > 0
              ? `Added ${added.length} track(s). ${errors[0]}`
              : `Added ${added.length} local ${
                  added.length === 1 ? 'track' : 'tracks'
                } to Your Library.`,
        });
        // Jump to library or start playing if user uploaded directly and nothing is playing
        if (!player.isPlaying && added.length > 0) {
          player.playTrack(
            added[0],
            [...added, ...allTracks].map((t) => t.id)
          );
        }
      } else if (errors.length > 0) {
        setUploadNotice({
          type: 'error',
          message: errors[0],
        });
      }

      setIsUploading(false);
    },
    [allTracks, player]
  );

  const handleRemoveLocalTrack = useCallback(
    async (trackId: string) => {
      const target = localTracks.find((t) => t.id === trackId);
      if (target?.audioUrl) {
        URL.revokeObjectURL(target.audioUrl);
      }
      setLocalTracks((prev) => prev.filter((t) => t.id !== trackId));
      setFavorites((prev) => prev.filter((id) => id !== trackId));
      setRecentIds((prev) => prev.filter((id) => id !== trackId));
      await removeLocalTrackBlob(trackId);
    },
    [localTracks]
  );

  const handleCreatePlaylist = useCallback(
    (name: string, description: string, initialTrackId?: string) => {
      const newPl: Playlist = {
        id: `pl-${Date.now()}`,
        name,
        description,
        trackIds: initialTrackId ? [initialTrackId] : [],
        isDefault: false,
        createdAt: Date.now(),
      };
      setCustomPlaylists((prev) => [newPl, ...prev]);
      setActiveSection('playlists');
      setActivePlaylistId(newPl.id);
    },
    []
  );

  const handleDeletePlaylist = useCallback(
    (playlistId: string) => {
      setCustomPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      if (activePlaylistId === playlistId) {
        setActivePlaylistId(null);
      }
    },
    [activePlaylistId]
  );

  const handleToggleTrackInPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const isDefault = DEFAULT_PLAYLISTS.some((p) => p.id === playlistId);
      if (isDefault) {
        setPlaylistOverrides((prev) => {
          const base =
            prev[playlistId] ??
            DEFAULT_PLAYLISTS.find((p) => p.id === playlistId)?.trackIds ??
            [];
          const exists = base.includes(trackId);
          return {
            ...prev,
            [playlistId]: exists
              ? base.filter((id) => id !== trackId)
              : [...base, trackId],
          };
        });
      } else {
        setCustomPlaylists((prev) =>
          prev.map((pl) => {
            if (pl.id !== playlistId) return pl;
            const exists = pl.trackIds.includes(trackId);
            return {
              ...pl,
              trackIds: exists
                ? pl.trackIds.filter((id) => id !== trackId)
                : [...pl.trackIds, trackId],
            };
          })
        );
      }
    },
    []
  );

  // Derived track collections
  const favoriteTracks = useMemo(
    () =>
      favorites
        .map((id) => tracksById.get(id))
        .filter((t): t is Track => Boolean(t)),
    [favorites, tracksById]
  );

  const recentTracks = useMemo(
    () =>
      recentIds
        .map((id) => tracksById.get(id))
        .filter((t): t is Track => Boolean(t)),
    [recentIds, tracksById]
  );

  const featuredPlaylist = allPlaylists[0];
  const featuredPlaylistTracks = useMemo(
    () =>
      (featuredPlaylist?.trackIds ?? [])
        .map((id) => tracksById.get(id))
        .filter((t): t is Track => Boolean(t)),
    [featuredPlaylist, tracksById]
  );

  const selectedPlaylist = useMemo(
    () => allPlaylists.find((p) => p.id === activePlaylistId) ?? null,
    [allPlaylists, activePlaylistId]
  );

  const selectedPlaylistTracks = useMemo(
    () =>
      (selectedPlaylist?.trackIds ?? [])
        .map((id) => tracksById.get(id))
        .filter((t): t is Track => Boolean(t)),
    [selectedPlaylist, tracksById]
  );

  // Search filtering
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return allTracks.filter(
      (t) =>
        t.title.toLowerCase().includes(normalizedQuery) ||
        t.artist.toLowerCase().includes(normalizedQuery) ||
        t.album.toLowerCase().includes(normalizedQuery) ||
        t.genre.toLowerCase().includes(normalizedQuery)
    );
  }, [allTracks, normalizedQuery]);

  // Helper to play a collection sequentially or shuffled
  const playCollection = useCallback(
    (collection: Track[], shuffleStart = false) => {
      if (collection.length === 0) return;
      const ids = collection.map((t) => t.id);
      if (shuffleStart) {
        if (!player.shuffle) player.toggleShuffle();
        const pick = collection[Math.floor(Math.random() * collection.length)];
        player.playTrack(pick, ids);
      } else {
        player.playTrack(collection[0], ids);
      }
    },
    [player]
  );

  // Drag-and-drop audio upload handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current += 1;
    if (e.dataTransfer.types.includes('Files')) {
      setIsDraggingFiles(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDraggingFiles(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDraggingFiles(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFilesSelected(e.dataTransfer.files);
    }
  };

  const totalQueueCount =
    player.upcomingTracks.upNext.length + player.upcomingTracks.contextNext.length;

  return (
    <div
      className="relative flex h-screen w-full overflow-hidden bg-[#09090D] text-[#F4F4F8]"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Hidden File Input for Local Audio Uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Drag-and-Drop Overlay */}
      {isDraggingFiles && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090D]/85 backdrop-blur-md p-6">
          <div className="flex max-w-md flex-col items-center rounded-2xl border-2 border-dashed border-cyan-400/70 bg-[#12121C] px-10 py-12 text-center shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white mb-4">
              <Upload className="h-7 w-7" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              Drop audio files to import
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Supports MP3, WAV, OGG, M4A, AAC, FLAC, and WEBM audio tracks.
            </p>
          </div>
        </div>
      )}

      {/* Left Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        activePlaylistId={activePlaylistId}
        playlists={allPlaylists}
        favoritesCount={favorites.length}
        libraryCount={allTracks.length}
        recentCount={recentTracks.length}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          setActivePlaylistId(null);
          setSearchQuery('');
        }}
        onSelectPlaylist={(plId) => {
          setActiveSection('playlists');
          setActivePlaylistId(plId);
          setSearchQuery('');
        }}
        onOpenNewPlaylist={() =>
          setPlaylistModalState({ mode: 'create', track: null })
        }
        onDeletePlaylist={handleDeletePlaylist}
        onTriggerUpload={() => fileInputRef.current?.click()}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onTriggerUpload={() => fileInputRef.current?.click()}
          queueCount={totalQueueCount}
          isQueueOpen={isQueueOpen}
          onToggleQueue={() => setIsQueueOpen((prev) => !prev)}
        />

        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-6 pb-36 sm:pb-32">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Upload Notification Banner */}
            {uploadNotice && (
              <div
                role="status"
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                  uploadNotice.type === 'success'
                    ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {uploadNotice.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <span className="truncate">{uploadNotice.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadNotice(null)}
                  aria-label="Dismiss notification"
                  className="shrink-0 rounded-md p-1 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Live Search Results Override */}
            {normalizedQuery ? (
              <section aria-label="Search Results" className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      Search Results
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                      {searchResults.length}{' '}
                      {searchResults.length === 1 ? 'track' : 'tracks'} matching
                      &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                  </div>
                  {searchResults.length > 0 && (
                    <button
                      type="button"
                      onClick={() => playCollection(searchResults, false)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Play Results</span>
                    </button>
                  )}
                </div>

                {searchResults.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] py-16 px-6 text-center">
                    <Music className="h-10 w-10 text-zinc-600 mb-3" />
                    <h2 className="font-display text-lg font-semibold text-white">
                      No matching tracks found
                    </h2>
                    <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                      Try searching by a different song title, artist, album, or
                      upload your own audio file.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  <TrackList
                    tracks={searchResults}
                    currentTrackId={player.currentTrack?.id ?? null}
                    isPlaying={player.isPlaying}
                    favoritesSet={favoritesSet}
                    onPlayTrack={(track) =>
                      player.playTrack(
                        track,
                        searchResults.map((t) => t.id)
                      )
                    }
                    onTogglePlayPause={() => void player.togglePlayPause()}
                    onToggleFavorite={toggleFavorite}
                    onAddToQueue={player.addToQueue}
                    onAddToPlaylist={(trackId) => {
                      const track = tracksById.get(trackId) ?? null;
                      setPlaylistModalState({ mode: 'add-track', track });
                    }}
                    onRemoveTrack={handleRemoveLocalTrack}
                    removeLabel="Delete uploaded track"
                  />
                )}
              </section>
            ) : (
              <>
                {/* HOME VIEW */}
                {activeSection === 'home' && (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                          {getGreeting()}
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                          Curated soundscapes and your personal audio library, ready to stream.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 sm:hidden">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-100"
                        >
                          <Upload className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Upload Audio</span>
                        </button>
                      </div>
                    </div>

                    {featuredPlaylist && (
                      <FeaturedHero
                        playlist={featuredPlaylist}
                        tracks={featuredPlaylistTracks}
                        currentTrack={player.currentTrack}
                        isPlaying={player.isPlaying}
                        onPlayPlaylist={(shuffleFirst) =>
                          playCollection(featuredPlaylistTracks, shuffleFirst)
                        }
                        onTogglePlayPause={() => void player.togglePlayPause()}
                      />
                    )}

                    {/* Recently Played Section */}
                    <section aria-label="Recently Played" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-xl font-semibold text-white">
                          Recently Played
                        </h2>
                        {recentTracks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveSection('recent')}
                            className="text-xs font-medium text-zinc-400 hover:text-cyan-300 transition-colors"
                          >
                            View all
                          </button>
                        )}
                      </div>

                      {recentTracks.length === 0 ? (
                        <div className="rounded-2xl border border-white/[0.07] bg-[#111118] p-8 text-center">
                          <p className="text-sm text-zinc-400">
                            Songs you play will appear here for quick replay.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                          {recentTracks.slice(0, 4).map((track) => (
                            <TrackCard
                              key={track.id}
                              track={track}
                              isActive={player.currentTrack?.id === track.id}
                              isPlaying={player.isPlaying}
                              isFavorite={favoritesSet.has(track.id)}
                              onPlay={() =>
                                player.playTrack(
                                  track,
                                  recentTracks.map((t) => t.id)
                                )
                              }
                              onTogglePlayPause={() =>
                                void player.togglePlayPause()
                              }
                              onToggleFavorite={() => toggleFavorite(track.id)}
                              onAddToQueue={() => player.addToQueue(track.id)}
                              onAddToPlaylist={() =>
                                setPlaylistModalState({
                                  mode: 'add-track',
                                  track,
                                })
                              }
                            />
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Recommended Tracks Section */}
                    <section aria-label="Recommended Tracks" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-white">
                            Recommended Tracks
                          </h2>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            Handpicked ambient, analog synth, and instrumental sessions
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection('library')}
                          className="text-xs font-medium text-zinc-400 hover:text-cyan-300 transition-colors"
                        >
                          Open library
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {allTracks.slice(0, 8).map((track) => (
                          <TrackCard
                            key={track.id}
                            track={track}
                            isActive={player.currentTrack?.id === track.id}
                            isPlaying={player.isPlaying}
                            isFavorite={favoritesSet.has(track.id)}
                            onPlay={() =>
                              player.playTrack(
                                track,
                                allTracks.map((t) => t.id)
                              )
                            }
                            onTogglePlayPause={() =>
                              void player.togglePlayPause()
                            }
                            onToggleFavorite={() => toggleFavorite(track.id)}
                            onAddToQueue={() => player.addToQueue(track.id)}
                            onAddToPlaylist={() =>
                              setPlaylistModalState({
                                mode: 'add-track',
                                track,
                              })
                            }
                          />
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {/* YOUR LIBRARY VIEW */}
                {activeSection === 'library' && (
                  <section aria-label="Your Library" className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                          Your Library
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400 font-mono-num">
                          {allTracks.length} tracks
                          {localTracks.length > 0 &&
                            ` · ${localTracks.length} uploaded`}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => playCollection(allTracks, false)}
                          disabled={allTracks.length === 0}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>Play All</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => playCollection(allTracks, true)}
                          disabled={allTracks.length === 0}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.08] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Shuffle className="h-4 w-4 text-cyan-400" />
                          <span>Shuffle</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="inline-flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/12 px-4 py-2.5 text-sm font-medium text-violet-200 hover:bg-violet-500/20 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Upload className="h-4 w-4 text-cyan-400" />
                          <span>
                            {isUploading ? 'Importing...' : 'Upload Audio'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {allTracks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] py-16 px-6 text-center">
                        <Music className="h-10 w-10 text-zinc-600 mb-3" />
                        <h2 className="font-display text-lg font-semibold text-white">
                          Your library is empty
                        </h2>
                        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                          Upload MP3, WAV, or other browser-supported audio files
                          to begin listening.
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
                        >
                          <Upload className="h-4 w-4" />
                          <span>Upload Audio</span>
                        </button>
                      </div>
                    ) : (
                      <TrackList
                        tracks={allTracks}
                        currentTrackId={player.currentTrack?.id ?? null}
                        isPlaying={player.isPlaying}
                        favoritesSet={favoritesSet}
                        onPlayTrack={(track) =>
                          player.playTrack(
                            track,
                            allTracks.map((t) => t.id)
                          )
                        }
                        onTogglePlayPause={() => void player.togglePlayPause()}
                        onToggleFavorite={toggleFavorite}
                        onAddToQueue={player.addToQueue}
                        onAddToPlaylist={(trackId) => {
                          const track = tracksById.get(trackId) ?? null;
                          setPlaylistModalState({ mode: 'add-track', track });
                        }}
                        onRemoveTrack={handleRemoveLocalTrack}
                        removeLabel="Delete uploaded track"
                      />
                    )}
                  </section>
                )}

                {/* FAVORITES VIEW */}
                {activeSection === 'favorites' && (
                  <section aria-label="Favorites" className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                          Favorites
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400 font-mono-num">
                          {favoriteTracks.length}{' '}
                          {favoriteTracks.length === 1 ? 'track' : 'tracks'} saved
                        </p>
                      </div>

                      {favoriteTracks.length > 0 && (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => playCollection(favoriteTracks, false)}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>Play Favorites</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => playCollection(favoriteTracks, true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
                          >
                            <Shuffle className="h-4 w-4 text-cyan-400" />
                            <span>Shuffle</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {favoriteTracks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] py-16 px-6 text-center">
                        <Heart className="h-10 w-10 text-zinc-600 mb-3" />
                        <h2 className="font-display text-lg font-semibold text-white">
                          No favorite tracks yet
                        </h2>
                        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                          Click the heart icon on any song to save it to your
                          personal favorites collection.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSection('library')}
                          className="mt-5 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
                        >
                          Browse Library
                        </button>
                      </div>
                    ) : (
                      <TrackList
                        tracks={favoriteTracks}
                        currentTrackId={player.currentTrack?.id ?? null}
                        isPlaying={player.isPlaying}
                        favoritesSet={favoritesSet}
                        onPlayTrack={(track) =>
                          player.playTrack(
                            track,
                            favoriteTracks.map((t) => t.id)
                          )
                        }
                        onTogglePlayPause={() => void player.togglePlayPause()}
                        onToggleFavorite={toggleFavorite}
                        onAddToQueue={player.addToQueue}
                        onAddToPlaylist={(trackId) => {
                          const track = tracksById.get(trackId) ?? null;
                          setPlaylistModalState({ mode: 'add-track', track });
                        }}
                      />
                    )}
                  </section>
                )}

                {/* RECENTLY PLAYED VIEW */}
                {activeSection === 'recent' && (
                  <section aria-label="Recently Played" className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                          Recently Played
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400 font-mono-num">
                          {recentTracks.length}{' '}
                          {recentTracks.length === 1 ? 'track' : 'tracks'} in
                          history
                        </p>
                      </div>

                      {recentTracks.length > 0 && (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => playCollection(recentTracks, false)}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>Play History</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRecentIds([])}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
                          >
                            <Trash2 className="h-4 w-4 text-zinc-400" />
                            <span>Clear History</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {recentTracks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] py-16 px-6 text-center">
                        <Clock className="h-10 w-10 text-zinc-600 mb-3" />
                        <h2 className="font-display text-lg font-semibold text-white">
                          No playback history yet
                        </h2>
                        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                          Tracks you listen to will be recorded here in order.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSection('home')}
                          className="mt-5 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
                        >
                          Discover Tracks
                        </button>
                      </div>
                    ) : (
                      <TrackList
                        tracks={recentTracks}
                        currentTrackId={player.currentTrack?.id ?? null}
                        isPlaying={player.isPlaying}
                        favoritesSet={favoritesSet}
                        onPlayTrack={(track) =>
                          player.playTrack(
                            track,
                            recentTracks.map((t) => t.id)
                          )
                        }
                        onTogglePlayPause={() => void player.togglePlayPause()}
                        onToggleFavorite={toggleFavorite}
                        onAddToQueue={player.addToQueue}
                        onAddToPlaylist={(trackId) => {
                          const track = tracksById.get(trackId) ?? null;
                          setPlaylistModalState({ mode: 'add-track', track });
                        }}
                      />
                    )}
                  </section>
                )}

                {/* PLAYLISTS DIRECTORY OR DETAIL VIEW */}
                {activeSection === 'playlists' && !selectedPlaylist && (
                  <section aria-label="Playlists" className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                          Playlists
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                          Curated collections and your custom mixes
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPlaylistModalState({ mode: 'create', track: null })
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-4 w-4" />
                        <span>New Playlist</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {allPlaylists.map((pl) => {
                        const plTracks = pl.trackIds
                          .map((id) => tracksById.get(id))
                          .filter((t): t is Track => Boolean(t));
                        const cover =
                          pl.coverUrl ?? plTracks[0]?.coverUrl ?? undefined;
                        const totalDur = plTracks.reduce(
                          (acc, t) => acc + t.duration,
                          0
                        );

                        return (
                          <article
                            key={pl.id}
                            className="group flex flex-col rounded-2xl border border-white/[0.08] bg-[#111118] p-4 hover:border-white/[0.16] hover:bg-[#161620] transition-all"
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0B0B11]">
                              <Artwork
                                src={cover}
                                alt={pl.name}
                                rounded="xl"
                                className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                              <button
                                type="button"
                                onClick={() => playCollection(plTracks, false)}
                                disabled={plTracks.length === 0}
                                aria-label={`Play ${pl.name}`}
                                className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 disabled:hidden transition-all duration-200"
                              >
                                <Play className="h-5 w-5 fill-current translate-x-0.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => setActivePlaylistId(pl.id)}
                              className="mt-4 text-left flex-1 focus-visible:outline-none"
                            >
                              <h2 className="font-display text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
                                {pl.name}
                              </h2>
                              <p className="mt-1 line-clamp-2 text-xs text-zinc-400 leading-relaxed">
                                {pl.description}
                              </p>
                              <p className="mt-3 font-mono-num text-xs text-zinc-500">
                                {plTracks.length}{' '}
                                {plTracks.length === 1 ? 'track' : 'tracks'} ·{' '}
                                {formatTime(totalDur)}
                              </p>
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}

                {activeSection === 'playlists' && selectedPlaylist && (
                  <section
                    aria-label={selectedPlaylist.name}
                    className="space-y-6"
                  >
                    <button
                      type="button"
                      onClick={() => setActivePlaylistId(null)}
                      className="text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                    >
                      &larr; All Playlists
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-end gap-6 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#161624] via-[#111118] to-[#0D0D14] p-6">
                      <Artwork
                        src={
                          selectedPlaylist.coverUrl ??
                          selectedPlaylistTracks[0]?.coverUrl
                        }
                        alt={selectedPlaylist.name}
                        rounded="xl"
                        className="h-32 w-32 sm:h-40 sm:w-40 border border-white/15 shadow-2xl"
                      />

                      <div className="flex-1 min-w-0 space-y-3">
                        <p className="text-xs font-semibold text-cyan-400">
                          {selectedPlaylist.isDefault
                            ? 'Curated Playlist'
                            : 'Custom Playlist'}
                        </p>
                        <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
                          {selectedPlaylist.name}
                        </h1>
                        <p className="text-sm text-zinc-400 max-w-xl">
                          {selectedPlaylist.description}
                        </p>
                        <p className="font-mono-num text-xs text-zinc-400">
                          {selectedPlaylistTracks.length}{' '}
                          {selectedPlaylistTracks.length === 1
                            ? 'track'
                            : 'tracks'}{' '}
                          ·{' '}
                          {formatTime(
                            selectedPlaylistTracks.reduce(
                              (sum, t) => sum + t.duration,
                              0
                            )
                          )}
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              playCollection(selectedPlaylistTracks, false)
                            }
                            disabled={selectedPlaylistTracks.length === 0}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>Play Playlist</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              playCollection(selectedPlaylistTracks, true)
                            }
                            disabled={selectedPlaylistTracks.length === 0}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.1] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Shuffle className="h-4 w-4 text-cyan-400" />
                            <span>Shuffle</span>
                          </button>
                          {!selectedPlaylist.isDefault && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePlaylist(selectedPlaylist.id)
                              }
                              className="inline-flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20 transition-colors whitespace-nowrap shrink-0"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {selectedPlaylistTracks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111118] py-16 px-6 text-center">
                        <ListMusic className="h-10 w-10 text-zinc-600 mb-3" />
                        <h2 className="font-display text-lg font-semibold text-white">
                          This playlist has no tracks yet
                        </h2>
                        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                          Browse Your Library and click the + button on any song
                          to add it to {selectedPlaylist.name}.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSection('library')}
                          className="mt-5 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
                        >
                          Add Tracks from Library
                        </button>
                      </div>
                    ) : (
                      <TrackList
                        tracks={selectedPlaylistTracks}
                        currentTrackId={player.currentTrack?.id ?? null}
                        isPlaying={player.isPlaying}
                        favoritesSet={favoritesSet}
                        onPlayTrack={(track) =>
                          player.playTrack(
                            track,
                            selectedPlaylistTracks.map((t) => t.id)
                          )
                        }
                        onTogglePlayPause={() => void player.togglePlayPause()}
                        onToggleFavorite={toggleFavorite}
                        onAddToQueue={player.addToQueue}
                        onAddToPlaylist={(trackId) => {
                          const track = tracksById.get(trackId) ?? null;
                          setPlaylistModalState({ mode: 'add-track', track });
                        }}
                        onRemoveTrack={(trackId) =>
                          handleToggleTrackInPlaylist(
                            selectedPlaylist.id,
                            trackId
                          )
                        }
                        removeLabel="Remove from playlist"
                      />
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Slide-over Queue Drawer */}
      <QueueDrawer
        isOpen={isQueueOpen}
        onClose={() => setIsQueueOpen(false)}
        currentTrack={player.currentTrack}
        isPlaying={player.isPlaying}
        upNext={player.upcomingTracks.upNext}
        contextNext={player.upcomingTracks.contextNext}
        onPlayTrack={(track) => player.playTrack(track)}
        onRemoveUpNext={player.removeFromUpNext}
        onClearUpNext={player.clearUpNext}
      />

      {/* Create / Add to Playlist Modal */}
      {playlistModalState && (
        <PlaylistModal
          mode={playlistModalState.mode}
          targetTrack={playlistModalState.track}
          playlists={allPlaylists}
          onClose={() => setPlaylistModalState(null)}
          onCreatePlaylist={handleCreatePlaylist}
          onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        />
      )}

      {/* Persistent Glassmorphic Bottom Music Player */}
      <BottomPlayer
        currentTrack={player.currentTrack}
        isPlaying={player.isPlaying}
        isLoading={player.isLoading}
        currentTime={player.currentTime}
        duration={player.duration}
        volume={player.volume}
        isMuted={player.isMuted}
        shuffle={player.shuffle}
        repeatMode={player.repeatMode}
        isFavorite={
          player.currentTrack ? favoritesSet.has(player.currentTrack.id) : false
        }
        audioError={player.audioError}
        isQueueOpen={isQueueOpen}
        onDismissError={player.clearError}
        onTogglePlayPause={() => void player.togglePlayPause()}
        onNext={player.nextTrack}
        onPrevious={player.previousTrack}
        onSeek={player.seekTo}
        onVolumeChange={player.setVolume}
        onToggleMute={player.toggleMute}
        onToggleShuffle={player.toggleShuffle}
        onCycleRepeat={player.cycleRepeatMode}
        onToggleFavorite={() => {
          if (player.currentTrack) toggleFavorite(player.currentTrack.id);
        }}
        onToggleQueue={() => setIsQueueOpen((prev) => !prev)}
      />
    </div>
  );
}
