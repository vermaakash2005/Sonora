import React from 'react';
import { ListOrdered, Menu, Search, Upload, X } from 'lucide-react';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  onTriggerUpload: () => void;
  queueCount: number;
  isQueueOpen: boolean;
  onToggleQueue: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onTriggerUpload,
  queueCount,
  isQueueOpen,
  onToggleQueue,
}) => {
  return (
    <header className="relative sm:sticky sm:top-0 z-30 flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#09090D]/80 px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 backdrop-blur-xl">
      {/* Left: Mobile Menu + Search Input */}
      <div className="flex flex-1 items-center gap-3 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08] transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search songs, artists, albums..."
            aria-label="Search songs, artists, or albums"
            className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#12121A] pl-10 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500/60 focus:bg-[#161622] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Upload + Queue Drawer Toggle */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onTriggerUpload}
          className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-white/[0.08] hover:border-white/20 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <Upload className="h-4 w-4 text-violet-400" />
          <span>Add Tracks</span>
        </button>

        <button
          type="button"
          onClick={onToggleQueue}
          aria-expanded={isQueueOpen}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
            isQueueOpen
              ? 'border-cyan-400/40 bg-cyan-500/15 text-white'
              : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]'
          }`}
        >
          <ListOrdered className="h-4 w-4 text-cyan-400" />
          <span className="hidden sm:inline">Queue</span>
          <span className="font-mono-num text-xs text-zinc-400">
            {queueCount}
          </span>
        </button>
      </div>
    </header>
  );
};
