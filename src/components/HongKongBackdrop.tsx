import React from 'react';

interface HongKongBackdropProps {
  variant?: 'office' | 'studio' | 'coliseum' | 'tvb' | 'street';
  className?: string;
}

const STARDUST = [
  { left: '8%', top: '75%', delay: '0s', dur: '6.2s', color: '#fde047', size: 5 },
  { left: '19%', top: '82%', delay: '1.1s', dur: '7.1s', color: '#f472b6', size: 6 },
  { left: '31%', top: '78%', delay: '2.4s', dur: '5.8s', color: '#38bdf8', size: 4 },
  { left: '46%', top: '85%', delay: '0.6s', dur: '6.8s', color: '#fbbf24', size: 5 },
  { left: '60%', top: '80%', delay: '3.0s', dur: '7.4s', color: '#f472b6', size: 6 },
  { left: '74%', top: '84%', delay: '1.8s', dur: '6.0s', color: '#fde047', size: 5 },
  { left: '86%', top: '77%', delay: '2.9s', dur: '6.6s', color: '#22d3ee', size: 4 },
  { left: '93%', top: '86%', delay: '0.9s', dur: '7.0s', color: '#fbbf24', size: 5 },
];

export const HongKongBackdrop: React.FC<HongKongBackdropProps> = ({
  variant = 'office',
  className = '',
}) => {
  const base = import.meta.env.BASE_URL;
  const imageSrc =
    variant === 'coliseum'
      ? `${base}assets/scenes/coliseum.jpg`
      : variant === 'studio'
        ? `${base}assets/scenes/studio.jpg`
        : `${base}assets/scenes/office.jpg`;

  const tintClass =
    variant === 'studio'
      ? 'bg-gradient-to-tr from-indigo-950/70 via-purple-900/35 to-amber-500/20'
      : variant === 'tvb'
        ? 'bg-gradient-to-tr from-slate-950/75 via-sky-900/40 to-cyan-400/15'
        : variant === 'street'
          ? 'bg-gradient-to-tr from-fuchsia-950/65 via-rose-900/35 to-amber-500/20'
          : variant === 'coliseum'
            ? 'bg-gradient-to-t from-[#080512]/80 via-transparent to-black/25'
            : 'bg-gradient-to-t from-[#080612]/82 via-[#080612]/18 to-black/25';

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={imageSrc}
        alt={variant}
        draggable={false}
        className="w-full h-full object-cover object-center scale-[1.03]"
      />
      <div className={`absolute inset-0 ${tintClass} pointer-events-none`} />

      {/* Animated Sweeping Harbour / Stage Spotlights */}
      <div
        className="animate-beam-left absolute -top-12 left-[18%] w-40 h-[130%] pointer-events-none blur-xl"
        style={{
          background:
            variant === 'coliseum'
              ? 'linear-gradient(180deg, rgba(251,191,36,0.45) 0%, rgba(251,191,36,0) 85%)'
              : 'linear-gradient(180deg, rgba(244,114,182,0.28) 0%, rgba(244,114,182,0) 80%)',
        }}
      />
      <div
        className="animate-beam-right absolute -top-12 right-[18%] w-44 h-[130%] pointer-events-none blur-xl"
        style={{
          background:
            variant === 'coliseum'
              ? 'linear-gradient(180deg, rgba(244,63,94,0.45) 0%, rgba(244,63,94,0) 85%)'
              : 'linear-gradient(180deg, rgba(56,189,248,0.25) 0%, rgba(56,189,248,0) 80%)',
        }}
      />

      {/* Drifting Golden & Neon Stardust Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {STARDUST.map((p, idx) => (
          <span
            key={idx}
            className="animate-stardust absolute rounded-full blur-[0.5px]"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>
    </div>
  );
};
