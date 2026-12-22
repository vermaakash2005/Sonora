export type RepeatMode = 'off' | 'all' | 'one';

export type NavSection =
  | 'home'
  | 'library'
  | 'favorites'
  | 'recent'
  | 'playlists';

export type SynthPresetId =
  | 'nocturne-echo'
  | 'tidal-drift'
  | 'velvet-static'
  | 'solar-bloom'
  | 'obsidian-pulse'
  | 'horizon-overture'
  | 'amber-glass'
  | 'arctic-lumen';

export interface CoverGradientTheme {
  from: string;
  via: string;
  to: string;
  accent: string;
  pattern: 'rings' | 'waves' | 'prism';
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  genre: string;
  coverUrl?: string;
  coverTheme?: CoverGradientTheme;
  audioSource: 'synth' | 'local';
  synthPreset?: SynthPresetId;
  audioUrl?: string;
  isLocal?: boolean;
  fileSize?: number;
  addedAt: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  coverUrl?: string;
  isDefault?: boolean;
  createdAt: number;
}

export interface PlaybackPreferences {
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  lastTrackId: string | null;
}
