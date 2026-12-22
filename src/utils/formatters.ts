export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseTrackFilename(filename: string): {
  title: string;
  artist: string;
} {
  const withoutExt = filename.replace(/\.[^/.]+$/, '').trim();
  const cleanName = withoutExt.replace(/_/g, ' ').replace(/\s+/g, ' ');

  // Support common "Artist - Title" naming pattern
  const dashSplit = cleanName.split(/\s+[-–—]\s+/);
  if (dashSplit.length >= 2) {
    const artist = dashSplit[0].trim();
    const title = dashSplit.slice(1).join(' - ').trim();
    if (artist && title) {
      return { title, artist };
    }
  }

  return {
    title: cleanName || 'Untitled Track',
    artist: 'Local Upload',
  };
}

const SUPPORTED_EXTENSIONS = new Set([
  'mp3',
  'wav',
  'ogg',
  'oga',
  'flac',
  'm4a',
  'aac',
  'webm',
  'opus',
]);

export function validateAudioFile(file: File): {
  valid: boolean;
  reason?: string;
} {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const hasAudioMime = file.type.startsWith('audio/');
  const hasSupportedExt = SUPPORTED_EXTENSIONS.has(ext);

  if (!hasAudioMime && !hasSupportedExt) {
    return {
      valid: false,
      reason: `"${file.name}" is not a supported audio format. Please upload MP3, WAV, OGG, M4A, AAC, FLAC, or WEBM files.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      reason: `"${file.name}" appears to be empty (0 bytes).`,
    };
  }

  // Verify browser decoder support when MIME type is provided
  if (file.type) {
    const probe = document.createElement('audio');
    const canPlay = probe.canPlayType(file.type);
    if (canPlay === '' && !hasSupportedExt) {
      return {
        valid: false,
        reason: `Your browser cannot decode "${file.name}" (${file.type}).`,
      };
    }
  }

  return { valid: true };
}

export function probeAudioDuration(objectUrl: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = 'metadata';

    const cleanup = () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('error', onError);
      audio.src = '';
    };

    const onLoaded = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      cleanup();
      resolve(dur);
    };

    const onError = () => {
      cleanup();
      reject(new Error('Unable to read audio metadata. The file may be corrupted or unsupported.'));
    };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('error', onError);
    audio.src = objectUrl;
  });
}
