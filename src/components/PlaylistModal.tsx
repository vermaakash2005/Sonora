import React, { useState } from 'react';
import { Check, ListPlus, Plus, X } from 'lucide-react';
import { Playlist, Track } from '../types/music';

interface PlaylistModalProps {
  mode: 'create' | 'add-track';
  targetTrack: Track | null;
  playlists: Playlist[];
  onClose: () => void;
  onCreatePlaylist: (name: string, description: string, initialTrackId?: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  mode,
  targetTrack,
  playlists,
  onClose,
  onCreatePlaylist,
  onToggleTrackInPlaylist,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showInlineCreate, setShowInlineCreate] = useState(mode === 'create');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreatePlaylist(
      trimmed,
      description.trim() || 'Custom collection curated in SONORA.',
      targetTrack?.id
    );
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="playlist-modal-title"
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#12121B] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="playlist-modal-title"
              className="font-display text-lg font-semibold text-white"
            >
              {mode === 'create' ? 'Create Playlist' : 'Add to Playlist'}
            </h2>
            {targetTrack && (
              <p className="mt-1 text-xs text-zinc-400">
                {targetTrack.title} · {targetTrack.artist}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Playlist selector when adding a track */}
        {mode === 'add-track' && targetTrack && (
          <div className="mt-5 space-y-2 max-h-60 overflow-y-auto pr-1">
            {playlists.map((pl) => {
              const includesTrack = pl.trackIds.includes(targetTrack.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onToggleTrackInPlaylist(pl.id, targetTrack.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                    includesTrack
                      ? 'border-violet-500/45 bg-violet-500/12 text-white'
                      : 'border-white/[0.07] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-medium">{pl.name}</p>
                    <p className="font-mono-num text-xs text-zinc-500">
                      {pl.trackIds.length} tracks
                    </p>
                  </div>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      includesTrack
                        ? 'border-cyan-400 bg-cyan-400 text-[#09090D]'
                        : 'border-white/20 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                </button>
              );
            })}

            {!showInlineCreate && (
              <button
                type="button"
                onClick={() => setShowInlineCreate(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-2.5 text-sm font-medium text-zinc-300 hover:border-violet-400/50 hover:text-white transition-colors"
              >
                <Plus className="h-4 w-4 text-cyan-400" />
                <span>New Playlist</span>
              </button>
            )}
          </div>
        )}

        {/* Create New Playlist Form */}
        {showInlineCreate && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="playlist-name"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Playlist Name
              </label>
              <input
                id="playlist-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Late Night Coding"
                required
                autoFocus
                className="h-10 w-full rounded-xl border border-white/10 bg-[#0B0B11] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="playlist-desc"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Description (optional)
              </label>
              <input
                id="playlist-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mood or theme for this mix"
                className="h-10 w-full rounded-xl border border-white/10 bg-[#0B0B11] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white hover:brightness-110 transition-all"
              >
                <ListPlus className="h-4 w-4" />
                <span>Create Playlist</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
