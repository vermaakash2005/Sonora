import React, { useState } from 'react';
import { Disc3 } from 'lucide-react';
import { CoverGradientTheme } from '../types/music';

interface ArtworkProps {
  src?: string;
  alt: string;
  theme?: CoverGradientTheme;
  spinning?: boolean;
  isPlaying?: boolean;
  rounded?: 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const DEFAULT_THEME: CoverGradientTheme = {
  from: '#1E1B4B',
  via: '#312E81',
  to: '#09090D',
  accent: '#8B5CF6',
  pattern: 'rings',
};

export const Artwork: React.FC<ArtworkProps> = ({
  src,
  alt,
  theme = DEFAULT_THEME,
  spinning = false,
  isPlaying = false,
  rounded = 'lg',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const radiusClass =
    rounded === 'full'
      ? 'rounded-full'
      : rounded === 'xl'
      ? 'rounded-xl'
      : rounded === 'md'
      ? 'rounded-md'
      : 'rounded-lg';

  const spinClass = spinning
    ? isPlaying
      ? 'animate-album-spin'
      : 'animate-album-paused'
    : '';

  const showImage = Boolean(src) && !imgError;

  return (
    <div
      className={`relative overflow-hidden select-none bg-[#14141D] shrink-0 ${radiusClass} ${spinClass} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${theme.from}, ${theme.via}, ${theme.to})`,
          }}
        >
          {/* Bespoke geometric sleeve vector */}
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 h-full w-full opacity-45"
            aria-hidden="true"
          >
            {theme.pattern === 'rings' && (
              <>
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1"
                  strokeOpacity="0.6"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="30"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1"
                  strokeOpacity="0.4"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="16"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1.2"
                  strokeOpacity="0.8"
                />
              </>
            )}
            {theme.pattern === 'prism' && (
              <>
                <polygon
                  points="60,16 102,92 18,92"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
                <polygon
                  points="60,32 88,84 32,84"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1"
                  strokeOpacity="0.4"
                />
              </>
            )}
            {theme.pattern === 'waves' && (
              <>
                <path
                  d="M0 45 Q 30 25, 60 45 T 120 45"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1.2"
                  strokeOpacity="0.6"
                />
                <path
                  d="M0 65 Q 30 45, 60 65 T 120 65"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1"
                  strokeOpacity="0.45"
                />
                <path
                  d="M0 85 Q 30 65, 60 85 T 120 85"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="1"
                  strokeOpacity="0.3"
                />
              </>
            )}
          </svg>
          <Disc3 className="relative h-1/3 w-1/3 text-white/80" strokeWidth={1.5} />
        </div>
      )}

      {/* Subtle vinyl spindle center ring when spinning in circular disc mode */}
      {spinning && rounded === 'full' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-3.5 w-3.5 rounded-full border border-white/25 bg-[#09090D]/90 shadow-inner" />
        </div>
      )}
    </div>
  );
};
