import React from 'react';
import type { ArtistId, Expression } from '../types/game';

interface ArtistPortraitProps {
  artistId: ArtistId;
  expression?: Expression;
  size?: 'sm' | 'md' | 'lg' | 'vn' | 'standee';
  className?: string;
}

export const ArtistPortrait: React.FC<ArtistPortraitProps> = ({
  artistId,
  expression = 'normal',
  size = 'md',
  className = '',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'w-12 h-12 rounded-xl'
      : size === 'md'
        ? 'w-20 h-20 rounded-2xl'
        : size === 'lg'
          ? 'w-28 h-28 rounded-2xl'
          : size === 'standee'
            ? 'w-full aspect-[3/4] rounded-2xl'
            : 'w-56 h-56 md:w-64 md:h-64 rounded-2xl';

  const ringColor =
    expression === 'sparkle'
      ? 'ring-2 ring-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.55)]'
      : expression === 'happy'
        ? 'ring-2 ring-pink-300/80 shadow-[0_0_20px_rgba(244,114,182,0.4)]'
        : expression === 'stressed'
          ? 'ring-2 ring-sky-400/70'
          : 'ring-1 ring-amber-200/35';

  return (
    <div
      className={`relative overflow-hidden bg-slate-950 shrink-0 select-none ${sizeClass} ${ringColor} ${className}`}
    >
      <img
        src={`${import.meta.env.BASE_URL}assets/portraits/${artistId}.jpg`}
        alt={artistId}
        draggable={false}
        className={`w-full h-full object-cover object-top transition-transform duration-300 ${
          expression === 'stressed' ? 'saturate-75 contrast-105' : 'saturate-110'
        }`}
      />

      {/* Subtle anime cel gloss highlight */}
      <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-white/10 pointer-events-none" />

      {/* Live Visual Novel Expression Indicator */}
      {expression === 'sparkle' && (
        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400/90 text-slate-950 text-[10px] font-black shadow-md animate-pulse">
          ✨
        </div>
      )}
      {expression === 'happy' && size !== 'sm' && (
        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-pink-500/85 text-white text-[10px] font-black shadow-md">
          ♪
        </div>
      )}
      {expression === 'stressed' && (
        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-sky-500/90 text-white text-[10px] font-black shadow-md">
          💧
        </div>
      )}
    </div>
  );
};
