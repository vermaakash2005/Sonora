import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Heart,
  ListOrdered,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RepeatMode, Track } from '../types/music';
import { formatTime } from '../utils/formatters';
import { Artwork } from './Artwork';

interface BottomPlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isFavorite: boolean;
  audioError: string | null;
  isQueueOpen: boolean;
  onDismissError: () => void;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: () => void;
  onToggleQueue: () => void;
}

export const BottomPlayer: React.FC<BottomPlayerProps> = ({
  currentTrack,
  isPlaying,
  isLoading,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeatMode,
  isFavorite,
  audioError,
  isQueueOpen,
  onDismissError,
  onTogglePlayPause,
  onNext,
  onPrevious,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onToggleQueue,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);

  const safeDuration = duration > 0 ? duration : currentTrack?.duration ?? 0;
  const progressPct =
    safeDuration > 0
      ? Math.min(100, Math.max(0, (currentTime / safeDuration) * 100))
      : 0;

  const seekFromClientX = (clientX: number) => {
    const bar = progressBarRef.current;
    if (!bar || safeDuration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * safeDuration);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!currentTrack) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSeek(true);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSeek) return;
    seekFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSeek) return;
    setIsDraggingSeek(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleProgressKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!currentTrack || safeDuration <= 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeek(Math.min(safeDuration, currentTime + 5));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeek(Math.max(0, currentTime - 5));
    }
  };

  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <footer className="fixed bottom-0 inset-x-0 z-40">
      {/* Audio Error Toast Banner */}
      {audioError && (
        <div className="mx-auto mb-2 max-w-xl px-4">
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-500/35 bg-[#1B1015]/95 px-4 py-2.5 text-xs text-red-200 backdrop-blur-xl shadow-lg"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span className="truncate">{audioError}</span>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss audio error"
              className="shrink-0 rounded-md p-1 text-red-300 hover:bg-red-500/20"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Glassmorphic Player Bar */}
      <div className="border-t border-white/[0.08] bg-[#0B0B11]/90 backdrop-blur-2xl px-3 sm:px-6 py-2.5 sm:py-3">
        {/* Mobile top hairline progress scrubber */}
        <div className="sm:hidden mb-2 flex items-center gap-2">
          <span className="font-mono-num text-[10px] text-zinc-400 w-8">
            {formatTime(currentTime)}
          </span>
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.min(
                1,
                Math.max(0, (e.clientX - rect.left) / rect.width)
              );
              onSeek(ratio * safeDuration);
            }}
            className="relative h-1.5 flex-1 cursor-pointer rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono-num text-[10px] text-zinc-500 w-8 text-right">
            {formatTime(safeDuration)}
          </span>
        </div>

        <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-3 sm:gap-6">
          {/* Left: Current Track Artwork + Info + Favorite */}
          <div className="flex items-center gap-3 min-w-0">
            {currentTrack ? (
              <>
                <div className="relative shrink-0">
                  <Artwork
                    src={currentTrack.coverUrl}
                    alt={`${currentTrack.title} album art`}
                    theme={currentTrack.coverTheme}
                    spinning
                    isPlaying={isPlaying}
                    rounded="full"
                    className="h-11 w-11 sm:h-12 sm:w-12 border border-white/15 shadow-md"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {currentTrack.title}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {currentTrack.artist}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-label={
                    isFavorite ? 'Remove from favorites' : 'Save to favorites'
                  }
                  className={`hidden xs:flex sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                    isFavorite
                      ? 'text-violet-400 hover:bg-violet-500/15'
                      : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
                  />
                </button>
              </>
            ) : (
              <p className="text-xs text-zinc-500">Select a track to play</p>
            )}
          </div>

          {/* Center: Playback Transport + Progress Bar */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1 sm:gap-3">
              {/* Shuffle */}
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
                title={shuffle ? 'Shuffle on' : 'Shuffle off'}
                className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  shuffle
                    ? 'text-cyan-400 bg-cyan-500/10'
                    : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>

              {/* Previous */}
              <button
                type="button"
                onClick={onPrevious}
                disabled={!currentTrack}
                aria-label="Previous track"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.06] hover:text-white disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>

              {/* Play / Pause */}
              <button
                type="button"
                onClick={onTogglePlayPause}
                disabled={!currentTrack}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 text-white shadow-lg shadow-violet-600/25 hover:brightness-110 active:scale-95 disabled:opacity-40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                ) : (
                  <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-current translate-x-0.5" />
                )}
              </button>

              {/* Next */}
              <button
                type="button"
                onClick={onNext}
                disabled={!currentTrack}
                aria-label="Next track"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.06] hover:text-white disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <SkipForward className="h-4 w-4 fill-current" />
              </button>

              {/* Repeat */}
              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                title={`Repeat: ${repeatMode}`}
                className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  repeatMode !== 'off'
                    ? 'text-cyan-400 bg-cyan-500/10'
                    : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <Repeat className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </button>
            </div>

            {/* Desktop Interactive Seek Progress Bar */}
            <div className="hidden sm:flex w-full max-w-lg items-center gap-2.5">
              <span className="font-mono-num text-[11px] text-zinc-400 w-10 text-right">
                {formatTime(currentTime)}
              </span>

              <div
                ref={progressBarRef}
                role="slider"
                tabIndex={0}
                aria-label="Playback progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(safeDuration)}
                aria-valuenow={Math.round(currentTime)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onKeyDown={handleProgressKeyDown}
                className="group relative flex h-5 flex-1 cursor-pointer items-center touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full"
              >
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/12 group-hover:h-2 transition-all">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `${progressPct}%` }}
                />
              </div>

              <span className="font-mono-num text-[11px] text-zinc-500 w-10">
                {formatTime(safeDuration)}
              </span>
            </div>
          </div>

          {/* Right: Queue & Volume Controls */}
          <div className="hidden sm:flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onToggleQueue}
              aria-label="Toggle playback queue"
              aria-pressed={isQueueOpen}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                isQueueOpen
                  ? 'bg-cyan-500/15 text-cyan-400'
                  : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <ListOrdered className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4 text-zinc-500" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <div className="relative flex w-24 items-center">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  aria-label="Volume"
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
