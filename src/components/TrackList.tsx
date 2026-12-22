import React from 'react';
import {
  Heart,
  ListPlus,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { Track } from '../types/music';
import { formatTime } from '../utils/formatters';
import { Artwork } from './Artwork';

interface TrackListProps {
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  favoritesSet: Set<string>;
  onPlayTrack: (track: Track) => void;
  onTogglePlayPause: () => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
  onAddToPlaylist: (trackId: string) => void;
  onRemoveTrack?: (trackId: string) => void;
  removeLabel?: string;
}

export const TrackList: React.FC<TrackListProps> = ({
  tracks,
  currentTrackId,
  isPlaying,
  favoritesSet,
  onPlayTrack,
  onTogglePlayPause,
  onToggleFavorite,
  onAddToQueue,
  onAddToPlaylist,
  onRemoveTrack,
  removeLabel = 'Remove',
}) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111118]/90">
      {/* Table Header */}
      <div className="hidden md:grid grid-cols-[44px_minmax(0,2fr)_minmax(0,1.2fr)_90px_140px] items-center gap-4 border-b border-white/[0.06] px-4 py-3 text-xs font-medium text-zinc-500">
        <span className="text-center">#</span>
        <span>Title</span>
        <span>Album</span>
        <span className="text-right">Duration</span>
        <span className="text-right">Actions</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-white/[0.04]">
        {tracks.map((track, idx) => {
          const isActive = currentTrackId === track.id;
          const isFav = favoritesSet.has(track.id);

          const handleRowPlay = () => {
            if (isActive) {
              onTogglePlayPause();
            } else {
              onPlayTrack(track);
            }
          };

          return (
            <div
              key={track.id}
              className={`group grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[44px_minmax(0,2fr)_minmax(0,1.2fr)_90px_140px] items-center gap-3 md:gap-4 px-3 sm:px-4 py-2.5 transition-colors ${
                isActive
                  ? 'bg-gradient-to-r from-violet-500/12 via-blue-500/5 to-transparent'
                  : 'hover:bg-white/[0.04]'
              }`}
            >
              {/* Index / Active Equalizer / Play Trigger (Desktop) */}
              <div className="hidden md:flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleRowPlay}
                  aria-label={
                    isActive && isPlaying
                      ? `Pause ${track.title}`
                      : `Play ${track.title}`
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  {isActive && isPlaying ? (
                    <>
                      <span className="flex items-end gap-0.5 h-3.5 group-hover:hidden">
                        <span className="w-0.5 h-full bg-cyan-400 rounded-full eq-bar-1" />
                        <span className="w-0.5 h-full bg-violet-400 rounded-full eq-bar-2" />
                        <span className="w-0.5 h-full bg-cyan-400 rounded-full eq-bar-3" />
                      </span>
                      <Pause className="hidden h-4 w-4 fill-current text-cyan-400 group-hover:block" />
                    </>
                  ) : (
                    <>
                      <span
                        className={`font-mono-num text-xs group-hover:hidden ${
                          isActive ? 'text-cyan-400 font-semibold' : 'text-zinc-500'
                        }`}
                      >
                        {(idx + 1).toString().padStart(2, '0')}
                      </span>
                      <Play className="hidden h-4 w-4 fill-current text-white group-hover:block" />
                    </>
                  )}
                </button>
              </div>

              {/* Artwork + Title + Artist */}
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleRowPlay}
                  aria-label={
                    isActive && isPlaying
                      ? `Pause ${track.title}`
                      : `Play ${track.title}`
                  }
                  className="relative shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <Artwork
                    src={track.coverUrl}
                    alt={track.title}
                    theme={track.coverTheme}
                    rounded="md"
                    className="h-11 w-11 border border-white/10"
                  />
                  <div
                    className={`md:hidden absolute inset-0 flex items-center justify-center rounded-md bg-black/55 transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {isActive && isPlaying ? (
                      <Pause className="h-4 w-4 fill-current text-cyan-400" />
                    ) : (
                      <Play className="h-4 w-4 fill-current text-white" />
                    )}
                  </div>
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={handleRowPlay}
                    className="block w-full text-left focus-visible:outline-none"
                  >
                    <p
                      className={`truncate text-sm font-semibold ${
                        isActive ? 'text-cyan-300' : 'text-zinc-100'
                      }`}
                    >
                      {track.title}
                    </p>
                  </button>
                  <p className="truncate text-xs text-zinc-400">
                    <span>{track.artist}</span>
                    {track.isLocal && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 text-zinc-600">
                          ·
                        </span>
                        <span className="text-violet-400">Local</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Album */}
              <p className="hidden md:block truncate text-xs text-zinc-400">
                {track.album}
              </p>

              {/* Duration */}
              <span className="hidden md:block text-right font-mono-num text-xs text-zinc-400">
                {formatTime(track.duration)}
              </span>

              {/* Row Actions */}
              <div className="flex items-center justify-end gap-1 shrink-0">
                <span className="md:hidden font-mono-num text-xs text-zinc-500 mr-1">
                  {formatTime(track.duration)}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(track.id)}
                  aria-label={
                    isFav
                      ? `Remove ${track.title} from favorites`
                      : `Add ${track.title} to favorites`
                  }
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                    isFav
                      ? 'text-violet-400 hover:bg-violet-500/15'
                      : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onAddToQueue(track.id)}
                  title="Add to queue"
                  aria-label={`Add ${track.title} to queue`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <ListPlus className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddToPlaylist(track.id)}
                  title="Add to playlist"
                  aria-label={`Add ${track.title} to playlist`}
                  className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <Plus className="h-4 w-4" />
                </button>

                {onRemoveTrack && (track.isLocal || removeLabel !== 'Remove') && (
                  <button
                    type="button"
                    onClick={() => onRemoveTrack(track.id)}
                    title={removeLabel}
                    aria-label={`${removeLabel} ${track.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
