import React from 'react';
import { ListMusic, Trash2, X } from 'lucide-react';
import { Track } from '../types/music';
import { formatTime } from '../utils/formatters';
import { Artwork } from './Artwork';

interface QueueDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  upNext: Track[];
  contextNext: Track[];
  onPlayTrack: (track: Track) => void;
  onRemoveUpNext: (index: number) => void;
  onClearUpNext: () => void;
}

export const QueueDrawer: React.FC<QueueDrawerProps> = ({
  isOpen,
  onClose,
  currentTrack,
  isPlaying,
  upNext,
  contextNext,
  onPlayTrack,
  onRemoveUpNext,
  onClearUpNext,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Playback Queue"
        className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-white/[0.08] bg-[#0E0E15]/95 backdrop-blur-xl shadow-2xl pb-24"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ListMusic className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-base font-semibold text-white">
              Playback Queue
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close queue panel"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Now Playing */}
          {currentTrack && (
            <section>
              <p className="text-xs font-semibold text-zinc-400 mb-3">
                Now Playing
              </p>
              <div className="flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
                <Artwork
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  theme={currentTrack.coverTheme}
                  spinning
                  isPlaying={isPlaying}
                  rounded="full"
                  className="h-11 w-11 border border-white/15"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cyan-300">
                    {currentTrack.title}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {currentTrack.artist}
                  </p>
                </div>
                <span className="font-mono-num text-xs text-zinc-400">
                  {formatTime(currentTrack.duration)}
                </span>
              </div>
            </section>
          )}

          {/* Added to Queue (Up Next) */}
          {upNext.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-zinc-400">
                  Queued Next ({upNext.length})
                </p>
                <button
                  type="button"
                  onClick={onClearUpNext}
                  className="text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-1.5">
                {upNext.map((track, idx) => (
                  <div
                    key={`${track.id}-${idx}`}
                    className="group flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-white/[0.05] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="flex flex-1 items-center gap-3 min-w-0 text-left"
                    >
                      <Artwork
                        src={track.coverUrl}
                        alt={track.title}
                        theme={track.coverTheme}
                        rounded="md"
                        className="h-10 w-10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-zinc-100">
                          {track.title}
                        </p>
                        <p className="truncate text-xs text-zinc-400">
                          {track.artist}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveUpNext(idx)}
                      aria-label={`Remove ${track.title} from queue`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Upcoming Context Tracks */}
          <section>
            <p className="text-xs font-semibold text-zinc-400 mb-3">
              Next from Collection
            </p>
            {contextNext.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4">
                No upcoming tracks remaining in this queue. Enable Repeat or pick another song.
              </p>
            ) : (
              <div className="space-y-1">
                {contextNext.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.05] transition-colors"
                  >
                    <Artwork
                      src={track.coverUrl}
                      alt={track.title}
                      theme={track.coverTheme}
                      rounded="md"
                      className="h-10 w-10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-200">
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {track.artist}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs text-zinc-500">
                      {formatTime(track.duration)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
};
