import React, { useEffect, useState } from 'react';
import { FastForward, Sparkles, CheckCircle2, Disc3, Film, Palmtree, Mic2 } from 'lucide-react';
import type { Artist, WeekExecutionLog } from '../types/game';
import { formatHKD, weekToDate } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { HongKongBackdrop } from './HongKongBackdrop';
import { sound } from '../utils/sound';

interface WeekPlaybackStageProps {
  weekNumber: number;
  artists: Artist[];
  logs: WeekExecutionLog[];
  onFinish: () => void;
}

const SLOT_LABELS = ['星期一至二', '星期三至四', '星期五至六'];
const STAT_NAMES: Record<string, string> = {
  vocal: '唱功',
  acting: '演技',
  charm: '儀態',
  talent: '才藝',
  wit: '口才',
  dance: '舞技',
};

export const WeekPlaybackStage: React.FC<WeekPlaybackStageProps> = ({
  weekNumber,
  artists,
  logs,
  onFinish,
}) => {
  const [slotIdx, setSlotIdx] = useState<number>(0);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);

  const dateInfo = weekToDate(weekNumber);

  useEffect(() => {
    if (done) return;
    sound.playClick();
    const delay = speed === 1 ? 1550 : 800;
    const timer = window.setTimeout(() => {
      if (slotIdx < 2) {
        setSlotIdx((s) => s + 1);
      } else {
        setDone(true);
        sound.playSuccess();
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [slotIdx, speed, done]);

  const currentSlotLogs = logs.filter((l) => l.slotIndex === slotIdx);
  const totalWeekMoney = logs.reduce((s, l) => s + l.moneyDelta, 0);
  const totalWeekFame = logs.reduce((s, l) => s + l.fameDelta, 0);
  const completedGigs = logs.filter((l) => l.completedGigTitle);

  const getStageIcon = (label: string) => {
    if (label.includes('休') || label.includes('旅')) return <Palmtree className="w-4 h-4 text-emerald-300" />;
    if (label.includes('戲') || label.includes('劇') || label.includes('影')) return <Film className="w-4 h-4 text-sky-300" />;
    if (label.includes('歌') || label.includes('聲') || label.includes('碟') || label.includes('紅館')) return <Disc3 className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />;
    return <Mic2 className="w-4 h-4 text-pink-300" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#06050d]">
      {/* Animated Studio / Coliseum Backdrop */}
      <div className="absolute inset-0">
        <HongKongBackdrop
          variant={completedGigs.length > 0 && done ? 'coliseum' : 'studio'}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/85" />
      </div>

      {/* Top Flip-Calendar Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5">
        <div className="game-hud-plate rounded-2xl px-5 py-2.5 flex items-center gap-4">
          <div>
            <div className="text-[10px] font-y2k tracking-[0.25em] text-amber-300">WEEKLY SCHEDULE PLAYBACK</div>
            <div className="font-serif-hk text-xl font-black text-white">{dateInfo.label}</div>
          </div>
          <div className="flex items-center gap-1.5">
            {SLOT_LABELS.map((lbl, idx) => (
              <div
                key={lbl}
                className={`px-3 py-1 rounded-lg text-xs font-black transition-all ${
                  idx === slotIdx && !done
                    ? 'bg-amber-400 text-slate-950 scale-105 shadow-[0_0_16px_rgba(251,191,36,0.7)]'
                    : idx < slotIdx || done
                      ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                      : 'bg-slate-900/70 text-slate-500 border border-white/10'
                }`}
              >
                {lbl}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!done && (
            <>
              <button
                onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                className="game-btn-dock px-4 py-2 rounded-xl text-xs font-black text-amber-200 cursor-pointer"
              >
                速度 {speed}x
              </button>
              <button
                onClick={() => {
                  setSlotIdx(2);
                  setDone(true);
                  sound.playSuccess();
                }}
                className="game-btn-dock px-4 py-2 rounded-xl text-xs font-black text-white flex items-center gap-1.5 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5 text-amber-300" />
                跳過動畫
              </button>
            </>
          )}
        </div>
      </div>

      {/* Center Live Artist Performance Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-4">
        <div
          className={`w-full max-w-6xl grid gap-5 ${
            artists.length === 1
              ? 'grid-cols-1 max-w-md'
              : artists.length === 2
                ? 'grid-cols-2 max-w-3xl'
                : artists.length === 3
                  ? 'grid-cols-3 max-w-5xl'
                  : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {artists.map((artist) => {
            const log = currentSlotLogs.find((l) => l.artistId === artist.id);
            const isRest = log?.actionLabel.includes('休') || log?.actionLabel.includes('旅');
            const isHit = !!log?.completedGigTitle;

            return (
              <div
                key={`${artist.id}-${slotIdx}`}
                className={`relative game-frame rounded-3xl p-4 flex flex-col items-center text-center transition-all duration-300 ${
                  isHit ? 'ring-2 ring-amber-300 shadow-[0_0_40px_rgba(251,191,36,0.45)]' : ''
                }`}
              >
                {/* Floating RPG Stat Popups */}
                {log && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 pointer-events-none w-full">
                    {Object.entries(log.statDeltas).map(([k, v]) => (
                      <span
                        key={k}
                        className="animate-rpg-pop px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs shadow-lg border border-amber-100"
                      >
                        {STAT_NAMES[k] || k} +{v}
                      </span>
                    ))}
                    {log.fameDelta > 0 && (
                      <span className="animate-rpg-pop px-3 py-0.5 rounded-full bg-pink-500 text-white font-black text-xs shadow-lg">
                        人氣 +{log.fameDelta}
                      </span>
                    )}
                    {log.moneyDelta > 0 && (
                      <span className="animate-rpg-pop px-3 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-black text-xs shadow-lg">
                        +{formatHKD(log.moneyDelta)}
                      </span>
                    )}
                  </div>
                )}

                {/* Live Activity Badge */}
                <div className="w-full flex items-center justify-between mb-2.5 px-1">
                  <span className="font-black text-white text-base">{artist.name}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 border border-amber-400/30 text-[11px] font-bold text-amber-200">
                    {getStageIcon(log?.actionLabel || '')}
                    <span className="max-w-[105px] truncate">{log?.actionLabel || '待命'}</span>
                  </span>
                </div>

                {/* Animated Portrait with Live Stage EQ / Aura */}
                <div className="relative w-full">
                  <ArtistPortrait
                    artistId={artist.id}
                    size="standee"
                    expression={isHit ? 'sparkle' : isRest ? 'happy' : 'normal'}
                    className="animate-breathe"
                  />
                  {/* Live Animated Soundwave EQ Bars at bottom of portrait */}
                  {!isRest && (
                    <div className="absolute bottom-2 left-3 right-3 flex items-end justify-center gap-1 h-7 pointer-events-none">
                      {[0, 1, 2, 3, 4, 5, 6, 7].map((bar) => (
                        <span
                          key={bar}
                          className="w-1.5 bg-gradient-to-t from-amber-400 to-rose-400 rounded-full animate-eq opacity-85"
                          style={{
                            height: `${45 + ((bar * 19) % 55)}%`,
                            animationDelay: `${bar * 0.08}s`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Outcome Subtitle */}
                <div className="mt-3 text-xs text-amber-100/95 font-medium min-h-[2.4rem] flex items-center justify-center leading-snug">
                  {log?.outcome || '行程執行中...'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Summary & Continue Bar */}
      <div className="relative z-10 px-6 pb-5">
        <div className="max-w-5xl mx-auto game-hud-plate rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 text-xs md:text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              <span className="font-bold text-white">本週淨收支：</span>
              <span className={`font-y2k font-black ${totalWeekMoney >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {totalWeekMoney >= 0 ? '+' : ''}{formatHKD(totalWeekMoney)}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="text-slate-300">人氣增長：</span>
              <span className="font-y2k font-bold text-pink-300">+{totalWeekFame}</span>
            </div>
            {completedGigs.length > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-black">
                🎉 殺青 {completedGigs.length} 個通告！
              </span>
            )}
          </div>

          <button
            onClick={() => {
              sound.playConfirm();
              onFinish();
            }}
            className={`px-7 py-2.5 rounded-xl font-black text-sm cursor-pointer transition-all ${
              done
                ? 'game-btn-gold text-slate-950 animate-pulse'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            {done ? '返回尖沙咀總部 ▶' : '立即結束並結算'}
          </button>
        </div>
      </div>
    </div>
  );
};
