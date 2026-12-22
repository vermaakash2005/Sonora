import React from 'react';
import {
  Clock,
  Heart,
  Home,
  Library,
  ListMusic,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { NavSection, Playlist } from '../types/music';

interface SidebarProps {
  activeSection: NavSection;
  activePlaylistId: string | null;
  playlists: Playlist[];
  favoritesCount: number;
  libraryCount: number;
  recentCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectSection: (section: NavSection) => void;
  onSelectPlaylist: (playlistId: string) => void;
  onOpenNewPlaylist: () => void;
  onDeletePlaylist: (playlistId: string) => void;
  onTriggerUpload: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  activePlaylistId,
  playlists,
  favoritesCount,
  libraryCount,
  recentCount,
  isMobileOpen,
  onCloseMobile,
  onSelectSection,
  onSelectPlaylist,
  onOpenNewPlaylist,
  onDeletePlaylist,
  onTriggerUpload,
}) => {
  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'library', label: 'Your Library', icon: Library, count: libraryCount },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: favoritesCount },
    { id: 'recent', label: 'Recently Played', icon: Clock, count: recentCount },
    { id: 'playlists', label: 'Playlists', icon: ListMusic, count: playlists.length },
  ];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const handlePlaylistClick = (id: string) => {
    onSelectPlaylist(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-[#0C0C12] border-r border-white/[0.07]">
      {/* Brand Mark */}
      <div className="flex items-center justify-between px-6 pt-6 pb-5">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 shadow-lg shadow-violet-500/20">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M4 14v-4" />
              <path d="M9 17V7" />
              <path d="M14 19V5" />
              <path d="M19 15V9" />
            </svg>
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
            SONORA
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary" className="px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeSection === item.id &&
            (item.id !== 'playlists' || activePlaylistId === null);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                isActive
                  ? 'bg-gradient-to-r from-violet-500/18 via-blue-500/10 to-transparent text-white border border-violet-500/25'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-cyan-400'
                      : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="font-mono-num text-xs text-zinc-500">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Local Upload CTA */}
      <div className="px-4 mt-5">
        <button
          type="button"
          onClick={() => {
            onTriggerUpload();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-white/[0.08] hover:border-violet-400/40 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <Upload className="h-4 w-4 text-cyan-400 shrink-0" />
          <span>Upload Audio</span>
        </button>
      </div>

      {/* Playlists List */}
      <div className="mt-6 flex-1 min-h-0 flex flex-col border-t border-white/[0.06] pt-4">
        <div className="flex items-center justify-between px-5 pb-2">
          <span className="text-xs font-semibold text-zinc-400">
            Your Playlists
          </span>
          <button
            type="button"
            onClick={onOpenNewPlaylist}
            title="Create playlist"
            aria-label="Create playlist"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-6 space-y-0.5">
          {playlists.map((pl) => {
            const isSelected =
              activeSection === 'playlists' && activePlaylistId === pl.id;
            return (
              <div
                key={pl.id}
                className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                  isSelected
                    ? 'bg-white/[0.08] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handlePlaylistClick(pl.id)}
                  className="flex-1 min-w-0 text-left pr-2 focus-visible:outline-none"
                >
                  <p className="truncate font-medium">{pl.name}</p>
                  <p className="font-mono-num text-[11px] text-zinc-500">
                    {pl.trackIds.length}{' '}
                    {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                  </p>
                </button>
                {!pl.isDefault && (
                  <button
                    type="button"
                    onClick={() => onDeletePlaylist(pl.id)}
                    aria-label={`Delete playlist ${pl.name}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full">{content}</aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
