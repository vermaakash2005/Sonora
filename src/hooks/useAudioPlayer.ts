import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RepeatMode, Track } from '../types/music';
import { getOrCreateSynthAudioUrl } from '../utils/audioSynth';
import {
  loadPlaybackPreferences,
  savePlaybackPreferences,
} from '../utils/storage';

interface UseAudioPlayerOptions {
  tracks: Track[];
  onTrackStarted?: (trackId: string) => void;
}

export function useAudioPlayer({ tracks, onTrackStarted }: UseAudioPlayerOptions) {
  const initialPrefs = useMemo(() => loadPlaybackPreferences(), []);

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(
    initialPrefs.lastTrackId
  );
  const [queueIds, setQueueIds] = useState<string[]>(() =>
    tracks.map((t) => t.id)
  );
  const [upNextIds, setUpNextIds] = useState<string[]>([]);
  const [historyIds, setHistoryIds] = useState<string[]>([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(initialPrefs.volume);
  const [isMuted, setIsMuted] = useState(initialPrefs.isMuted);
  const [shuffle, setShuffle] = useState(initialPrefs.shuffle);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(
    initialPrefs.repeatMode
  );
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playRequestIdRef = useRef(0);
  const loadedTrackIdRef = useRef<string | null>(null);
  const tracksMap = useMemo(() => {
    const map = new Map<string, Track>();
    tracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [tracks]);

  // Keep queueIds synchronized when tracks are added/removed
  useEffect(() => {
    setQueueIds((prev) => {
      const validIds = prev.filter((id) => tracksMap.has(id));
      if (validIds.length === 0 && tracks.length > 0) {
        return tracks.map((t) => t.id);
      }
      return validIds;
    });
    setUpNextIds((prev) => prev.filter((id) => tracksMap.has(id)));
  }, [tracks, tracksMap]);

  // Ensure currentTrackId resolves to an existing track if available
  const currentTrack = useMemo(() => {
    if (currentTrackId && tracksMap.has(currentTrackId)) {
      return tracksMap.get(currentTrackId)!;
    }
    return tracks[0] ?? null;
  }, [currentTrackId, tracksMap, tracks]);

  // Persist playback preferences
  useEffect(() => {
    savePlaybackPreferences({
      volume,
      isMuted,
      shuffle,
      repeatMode,
      lastTrackId: currentTrack?.id ?? null,
    });
  }, [volume, isMuted, shuffle, repeatMode, currentTrack?.id]);

  // Lazily resolve playable URL for any track
  const resolveTrackUrl = useCallback((track: Track): string | null => {
    if (track.audioSource === 'synth' && track.synthPreset) {
      return getOrCreateSynthAudioUrl(track.synthPreset);
    }
    return track.audioUrl ?? null;
  }, []);

  // Initialize single authoritative HTML5 Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = initialPrefs.volume;
    audio.muted = initialPrefs.isMuted;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [initialPrefs.isMuted, initialPrefs.volume]);

  // Sync volume & mute to HTML5 Audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Load and optionally start playing a track
  const loadAndPlayTrack = useCallback(
    async (track: Track, shouldAutoPlay: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;

      const reqId = ++playRequestIdRef.current;
      setAudioError(null);
      setIsLoading(true);
      setCurrentTrackId(track.id);
      setCurrentTime(0);
      setDuration(track.duration || 0);

      // Strictly stop previous playback first
      audio.pause();

      const src = resolveTrackUrl(track);
      if (!src) {
        setIsLoading(false);
        setIsPlaying(false);
        setAudioError(`Audio source unavailable for "${track.title}".`);
        return;
      }

      if (loadedTrackIdRef.current !== track.id || audio.src !== src) {
        loadedTrackIdRef.current = track.id;
        audio.src = src;
        audio.load();
      } else {
        audio.currentTime = 0;
      }

      if (!shouldAutoPlay) {
        setIsLoading(false);
        setIsPlaying(false);
        return;
      }

      try {
        await audio.play();
        if (playRequestIdRef.current !== reqId) return;
        setIsPlaying(true);
        setIsLoading(false);
        onTrackStarted?.(track.id);
      } catch (err) {
        if (playRequestIdRef.current !== reqId) return;
        setIsLoading(false);
        setIsPlaying(false);
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          setAudioError(
            'Playback was paused by browser autoplay rules. Press Play to listen.'
          );
        } else {
          setAudioError(
            `Unable to play "${track.title}". The audio format may be unsupported or corrupted.`
          );
        }
      }
    },
    [onTrackStarted, resolveTrackUrl]
  );

  // Preload initial track metadata silently on mount if none loaded yet
  useEffect(() => {
    if (!currentTrack || loadedTrackIdRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    const src = resolveTrackUrl(currentTrack);
    if (src) {
      loadedTrackIdRef.current = currentTrack.id;
      audio.src = src;
      setDuration(currentTrack.duration || 0);
    }
  }, [currentTrack, resolveTrackUrl]);

  const playTrack = useCallback(
    (track: Track, contextTrackIds?: string[]) => {
      if (currentTrack && currentTrack.id !== track.id) {
        setHistoryIds((prev) => [currentTrack.id, ...prev].slice(0, 30));
      }
      if (contextTrackIds && contextTrackIds.length > 0) {
        setQueueIds(contextTrackIds);
      }
      void loadAndPlayTrack(track, true);
    },
    [currentTrack, loadAndPlayTrack]
  );

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    setAudioError(null);

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    // Ensure src is loaded before calling play()
    if (!loadedTrackIdRef.current || !audio.src) {
      await loadAndPlayTrack(currentTrack, true);
      return;
    }

    const reqId = ++playRequestIdRef.current;
    try {
      setIsLoading(true);
      await audio.play();
      if (playRequestIdRef.current !== reqId) return;
      setIsPlaying(true);
      setIsLoading(false);
      onTrackStarted?.(currentTrack.id);
    } catch {
      if (playRequestIdRef.current !== reqId) return;
      setIsLoading(false);
      setIsPlaying(false);
      setAudioError(`Could not resume "${currentTrack.title}".`);
    }
  }, [currentTrack, isPlaying, loadAndPlayTrack, onTrackStarted]);

  const nextTrack = useCallback(
    (fromAutoEnd = false) => {
      if (!currentTrack) return;

      // 1. Respect Repeat One on natural track end
      if (fromAutoEnd && repeatMode === 'one') {
        const audio = audioRef.current;
        if (audio) {
          audio.currentTime = 0;
          void audio.play().then(() => {
            setIsPlaying(true);
          }).catch(() => {
            setIsPlaying(false);
          });
        }
        return;
      }

      // 2. Prioritize explicit "Up Next" queued tracks
      if (upNextIds.length > 0) {
        const [nextId, ...rest] = upNextIds;
        const nextItem = tracksMap.get(nextId);
        setUpNextIds(rest);
        if (nextItem) {
          setHistoryIds((prev) => [currentTrack.id, ...prev].slice(0, 30));
          void loadAndPlayTrack(nextItem, true);
          return;
        }
      }

      const activeQueue = queueIds.length > 0 ? queueIds : tracks.map((t) => t.id);
      if (activeQueue.length === 0) return;

      // 3. Shuffle mode
      if (shuffle && activeQueue.length > 1) {
        const candidates = activeQueue.filter((id) => id !== currentTrack.id);
        const randomId = candidates[Math.floor(Math.random() * candidates.length)];
        const randomTrack = tracksMap.get(randomId);
        if (randomTrack) {
          setHistoryIds((prev) => [currentTrack.id, ...prev].slice(0, 30));
          void loadAndPlayTrack(randomTrack, true);
        }
        return;
      }

      // 4. Sequential order
      const idx = activeQueue.indexOf(currentTrack.id);
      const isLast = idx === -1 || idx >= activeQueue.length - 1;

      if (isLast) {
        if (repeatMode === 'all' || !fromAutoEnd) {
          const firstTrack = tracksMap.get(activeQueue[0]);
          if (firstTrack) {
            setHistoryIds((prev) => [currentTrack.id, ...prev].slice(0, 30));
            void loadAndPlayTrack(firstTrack, true);
          }
        } else {
          // Stop cleanly at end when Repeat is off
          setIsPlaying(false);
          setCurrentTime(0);
          if (audioRef.current) {
            audioRef.current.currentTime = 0;
          }
        }
        return;
      }

      const nextItem = tracksMap.get(activeQueue[idx + 1]);
      if (nextItem) {
        setHistoryIds((prev) => [currentTrack.id, ...prev].slice(0, 30));
        void loadAndPlayTrack(nextItem, true);
      }
    },
    [
      currentTrack,
      loadAndPlayTrack,
      queueIds,
      repeatMode,
      shuffle,
      tracks,
      tracksMap,
      upNextIds,
    ]
  );

  const previousTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    // Restart current track if > 3 seconds into playback
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    // Pop from history if available
    if (historyIds.length > 0) {
      const [prevId, ...rest] = historyIds;
      const prevItem = tracksMap.get(prevId);
      setHistoryIds(rest);
      if (prevItem) {
        void loadAndPlayTrack(prevItem, true);
        return;
      }
    }

    const activeQueue = queueIds.length > 0 ? queueIds : tracks.map((t) => t.id);
    if (activeQueue.length === 0) return;
    const idx = activeQueue.indexOf(currentTrack.id);
    const prevIdx = idx <= 0 ? activeQueue.length - 1 : idx - 1;
    const prevItem = tracksMap.get(activeQueue[prevIdx]);
    if (prevItem) {
      void loadAndPlayTrack(prevItem, true);
    }
  }, [currentTrack, historyIds, loadAndPlayTrack, queueIds, tracks, tracksMap]);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxDur = Number.isFinite(audio.duration) ? audio.duration : duration;
    const clamped = Math.max(0, Math.min(seconds, maxDur || 0));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, [duration]);

  const seekRelative = useCallback((deltaSeconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxDur = Number.isFinite(audio.duration) ? audio.duration : duration;
    const next = Math.max(0, Math.min((audio.currentTime || 0) + deltaSeconds, maxDur || 0));
    audio.currentTime = next;
    setCurrentTime(next);
  }, [duration]);

  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) =>
      prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'
    );
  }, []);

  const addToQueue = useCallback((trackId: string) => {
    setUpNextIds((prev) => [...prev, trackId]);
  }, []);

  const removeFromUpNext = useCallback((index: number) => {
    setUpNextIds((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearUpNext = useCallback(() => {
    setUpNextIds([]);
  }, []);

  // Wire HTML5 Audio element events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setIsLoading(false);
    };

    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };
    const handlePause = () => {
      setIsPlaying(false);
    };
    const handleEnded = () => {
      nextTrack(true);
    };
    const handleError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      const errCode = audio.error?.code;
      if (errCode === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
        setAudioError('This audio file format is not supported by your browser.');
      } else if (errCode === MediaError.MEDIA_ERR_DECODE) {
        setAudioError('Audio decoding failed. The file may be corrupted.');
      } else if (errCode === MediaError.MEDIA_ERR_NETWORK) {
        setAudioError('A network error interrupted audio playback.');
      } else {
        setAudioError('Unable to load or play this audio track.');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [nextTrack]);

  // OS MediaSession integration
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album,
        artwork: currentTrack.coverUrl
          ? [{ src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.setActionHandler('play', () => void togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => void togglePlayPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => previousTrack());
    } catch {
      // Ignore MediaSession errors in restricted contexts
    }
  }, [currentTrack, nextTrack, previousTrack, togglePlayPause]);

  // Compute upcoming queue preview
  const upcomingTracks = useMemo(() => {
    const upNext = upNextIds
      .map((id) => tracksMap.get(id))
      .filter((t): t is Track => Boolean(t));

    const activeQueue = queueIds.length > 0 ? queueIds : tracks.map((t) => t.id);
    const currentIdx = currentTrack ? activeQueue.indexOf(currentTrack.id) : -1;

    const remainingIds =
      currentIdx >= 0
        ? [
            ...activeQueue.slice(currentIdx + 1),
            ...(repeatMode === 'all' ? activeQueue.slice(0, currentIdx) : []),
          ]
        : activeQueue;

    const contextNext = remainingIds
      .map((id) => tracksMap.get(id))
      .filter((t): t is Track => Boolean(t));

    return { upNext, contextNext };
  }, [currentTrack, queueIds, repeatMode, tracks, tracksMap, upNextIds]);

  return {
    currentTrack,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    audioError,
    clearError: () => setAudioError(null),
    playTrack,
    togglePlayPause,
    nextTrack: () => nextTrack(false),
    previousTrack,
    seekTo,
    seekRelative,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
    addToQueue,
    removeFromUpNext,
    clearUpNext,
    upcomingTracks,
  };
}
