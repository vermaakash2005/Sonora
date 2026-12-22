import React from 'react';
import { Pause, Play, Shuffle } from 'lucide-react';
import { Playlist, Track } from '../types/music';
import { FEATURED_BANNER_URL } from '../data/sampleTracks';
import { formatTime } from '../utils/formatters';
import { Artwork } from './Artwork';

interface FeaturedHeroProps {
  playlist: Playlist;
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPlaylist: (shuffleFirst?: boolean) => void;
  onTogglePlayPause: () => void;
}

export const FeaturedHero: React.FC<FeaturedHeroProps> = ({
  playlist,
  tracks,
  currentTrack,
  isPlaying,
  onPlayPlaylist,
  onTogglePlayPause,
}) => {
  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);
  const isPlaylistActive =
    currentTrack !== null && playlist.trackIds.includes(currentTrack.id);

  const heroTrack =
    isPlaylistActive && currentTrack ? currentTrack : tracks[0] ?? null;

  return (
    <section
      aria-label="Featured Playlist"
      className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111118]"
    >
      {/* Background atmospheric banner with measured dark contrast scrim */}
      <div className="absolute inset-0">
        <img
          src={FEATURED_BANNER_URL}
          alt={playlist.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090D] via-[#09090D]/85 to-[#09090D]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-transparent to-[#09090D]/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 sm:p-8 lg:p-10">
        <div className="max-w-xl space-y-4">
          <p className="text-xs font-semibold tracking-wider text-cyan-400">
            Featured Collection
          </p>

          <h2
            className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-[1.1]"
            style={{ textWrap: 'balance' }}
          >
            {playlist.name}
          </h2>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-lg">
            {playlist.description}
          </p>

          {/* Clean unboxed metadata */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-400 font-mono-num">
            <span>{tracks.length} tracks</span>
            <span aria-hidden="true">·</span>
            <span>{formatTime(totalSeconds)} total</span>
            {heroTrack && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-zinc-300">
                  Now featuring {heroTrack.title}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (isPlaylistActive) {
                  onTogglePlayPause();
                } else {
                  onPlayPlaylist(false);
                }
              }}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:brightness-110 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {isPlaylistActive && isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>Pause Session</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play Collection</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onPlayPlaylist(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md hover:bg-white/[0.12] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <Shuffle className="h-4 w-4 text-cyan-400" />
              <span>Shuffle Play</span>
            </button>
          </div>
        </div>

        {/* Animated Vinyl Artwork Showcase */}
        {heroTrack && (
          <div className="hidden sm:flex items-center justify-center shrink-0 pr-2">
            <div className="relative flex items-center justify-center">
              <div
                className={`absolute -inset-4 rounded-full bg-gradient-to-tr from-violet-600/30 via-blue-500/20 to-cyan-400/30 blur-2xl transition-opacity duration-500 ${
                  isPlaylistActive && isPlaying ? 'opacity-100' : 'opacity-45'
                }`}
                aria-hidden="true"
              />
              <Artwork
                src={heroTrack.coverUrl}
                alt={`${heroTrack.title} album art`}
                theme={heroTrack.coverTheme}
                spinning
                isPlaying={isPlaylistActive && isPlaying}
                rounded="full"
                className="h-36 w-36 lg:h-44 lg:w-44 border-2 border-white/15 shadow-2xl"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
