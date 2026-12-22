import { PlaybackPreferences, Playlist } from '../types/music';

const KEYS = {
  FAVORITES: 'sonora_favorites_v1',
  RECENT: 'sonora_recent_v1',
  CUSTOM_PLAYLISTS: 'sonora_custom_playlists_v1',
  PLAYLIST_OVERRIDES: 'sonora_playlist_overrides_v1',
  PREFS: 'sonora_prefs_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadFavorites(): string[] {
  return safeRead<string[]>(KEYS.FAVORITES, ['trk-nocturne-echo', 'trk-horizon-overture']);
}

export function saveFavorites(ids: string[]): void {
  safeWrite(KEYS.FAVORITES, ids);
}

export function loadRecentTrackIds(): string[] {
  return safeRead<string[]>(KEYS.RECENT, [
    'trk-nocturne-echo',
    'trk-tidal-drift',
    'trk-velvet-static',
  ]);
}

export function saveRecentTrackIds(ids: string[]): void {
  safeWrite(KEYS.RECENT, ids.slice(0, 25));
}

export function loadCustomPlaylists(): Playlist[] {
  return safeRead<Playlist[]>(KEYS.CUSTOM_PLAYLISTS, []);
}

export function saveCustomPlaylists(playlists: Playlist[]): void {
  safeWrite(KEYS.CUSTOM_PLAYLISTS, playlists);
}

export function loadPlaylistTrackOverrides(): Record<string, string[]> {
  return safeRead<Record<string, string[]>>(KEYS.PLAYLIST_OVERRIDES, {});
}

export function savePlaylistTrackOverrides(map: Record<string, string[]>): void {
  safeWrite(KEYS.PLAYLIST_OVERRIDES, map);
}

const DEFAULT_PREFS: PlaybackPreferences = {
  volume: 0.78,
  isMuted: false,
  shuffle: false,
  repeatMode: 'off',
  lastTrackId: 'trk-nocturne-echo',
};

export function loadPlaybackPreferences(): PlaybackPreferences {
  return {
    ...DEFAULT_PREFS,
    ...safeRead<Partial<PlaybackPreferences>>(KEYS.PREFS, {}),
  };
}

export function savePlaybackPreferences(prefs: PlaybackPreferences): void {
  safeWrite(KEYS.PREFS, prefs);
}
