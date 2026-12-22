import React from 'react';
import { Heart, ListPlus, Pause, Play, Plus } from 'lucide-react';
import { Track } from '../types/music';
import { formatTime } from '../utils/formatters';
import { Artwork } from './Artwork';

interface TrackCardProps {
  track: Track;
  isActive: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  onPlay: () => void;
  onTogglePlayPause: () => void;
  onToggleFavorite: () => void;
  onAddToQueue: () => void;
  onAddToPlaylist: () => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  isActive,
  isPlaying,
  isFavorite,
  onPlay,
  onTogglePlayPause,
  onToggleFavorite,
  onAddToQueue,
  onAddToPlaylist,
}) => {
  const handleCardPlay = () => {
    if (isActive) {
      onTogglePlayPause();
    } else {
      onPlay();
    }
  };

  return (
    <article
      className={`group relative flex flex-col rounded-2xl border p-3.5 transition-all duration-200 ${
        isActive
          ? 'border-violet-500/40 bg-[#171724]'
          : 'border-white/[0.07] bg-[#111118] hover:border-white/[0.15] hover:bg-[#161620]'
      }`}
    >
      {/* Artwork + Hover Play Action */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#0D0D14]">
        <Artwork
          src={track.coverUrl}
          alt={`${track.title} by ${track.artist}`}
          theme={track.coverTheme}
          rounded="xl"
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-200 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />

        <button
          type="button"
          onClick={handleCardPlay}
          aria-label={
            isActive && isPlaying
              ? `Pause ${track.title}`
              : `Play ${track.title}`
          }
          className={`absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 text-white shadow-xl shadow-black/50 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            isActive
              ? 'translate-y-0 opacity-100'
              : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
          }`}
        >
          {isActive && isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current translate-x-0.5" />
          )}
        </button>
      </div>

      {/* Track Metadata (clean unboxed text) */}
      <div className="mt-3.5 min-w-0">
        <button
          type="button"
          onClick={handleCardPlay}
          className="block w-full text-left focus-visible:outline-none"
        >
          <h3
            className={`truncate text-sm font-semibold transition-colors ${
              isActive ? 'text-cyan-300' : 'text-zinc-100 group-hover:text-white'
            }`}
          >
            {track.title}
          </h3>
        </button>
        <p className="mt-1 truncate text-xs text-zinc-400">
          <span>{track.artist}</span>
          <span aria-hidden="true" className="mx-1.5 text-zinc-600">
            ·
          </span>
          <span className="font-mono-num text-zinc-500">
            {formatTime(track.duration)}
          </span>
        </p>
      </div>

      {/* Quick Actions Row */}
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-2.5">
        <span className="truncate text-[11px] text-zinc-500 pr-2">
          {track.isLocal ? 'Local File' : track.genre}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={
              isFavorite
                ? `Remove ${track.title} from favorites`
                : `Add ${track.title} to favorites`
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
              isFavorite
                ? 'text-violet-400 hover:bg-violet-500/15'
                : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onAddToQueue}
            title="Add to queue"
            aria-label={`Add ${track.title} to queue`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <ListPlus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onAddToPlaylist}
            title="Add to playlist"
            aria-label={`Add ${track.title} to playlist`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
