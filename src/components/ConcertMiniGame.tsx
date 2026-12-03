import React, { useEffect, useRef, useState } from 'react';
import { Flame, Sparkles, Trophy, X } from 'lucide-react';
import type { Artist, ArtistId } from '../types/game';
import { formatHKD } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { HongKongBackdrop } from './HongKongBackdrop';
import { sound } from '../utils/sound';

export interface ConcertMiniGameReward {
  artistId: ArtistId;
  rank: 'S' | 'A' | 'B' | 'C';
  score: number;
  maxCombo: number;
  moneyEarned: number;
  fameGain: number;
  statGain: number;
}

interface ConcertMiniGameProps {
  artists: Artist[];
  onComplete: (reward: ConcertMiniGameReward) => void;
  onClose: () => void;
}

const PADS = [
  { key: 'a', label: 'A', name: '東面台', color: '#f59e0b' },
  { key: 's', label: 'S', name: '南面台', color: '#ec4899' },
  { key: 'd', label: 'D', name: '西面台', color: '#38bdf8' },
  { key: 'f', label: 'F', name: '北面台', color: '#a855f7' },
];

export const ConcertMiniGame: React.FC<ConcertMiniGameProps> = ({
  artists,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'pick' | 'playing' | 'result'>('pick');
  const [artistId, setArtistId] = useState<ArtistId>(artists[0]?.id || 'joey');
  const [timeLeft, setTimeLeft] = useState(15);
  const [activePad, setActivePad] = useState<number>(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [flashText, setFlashText] = useState<string>('');
  const padTimerRef = useRef<number | null>(null);

  const artist = artists.find((a) => a.id === artistId) || artists[0];

  const spawnNextPad = () => {
    setActivePad((prev) => {
      let next = Math.floor(Math.random() * 4);
      if (next === prev) next = (next + 1) % 4;
      return next;
    });
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    sound.startTrack('coliseum');

    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(countdown);
          setPhase('result');
          sound.playAwardFanfare();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    padTimerRef.current = window.setInterval(() => {
      spawnNextPad();
    }, 950);

    return () => {
      window.clearInterval(countdown);
      if (padTimerRef.current) window.clearInterval(padTimerRef.current);
    };
  }, [phase]);

  const handlePadHit = (idx: number) => {
    if (phase !== 'playing') return;
    if (idx === activePad) {
      sound.playPerfectHit();
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      const pts = 100 + Math.min(200, nextCombo * 20);
      setScore((s) => s + pts);
      setFlashText(nextCombo >= 6 ? `🔥 FEVER x${nextCombo}! +${pts}` : `✨ PERFECT! +${pts}`);
      spawnNextPad();
    } else {
      sound.playWarning();
      setCombo(0);
      setFlashText('MISS! 節拍漏咗少少！');
    }
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const idx = PADS.findIndex((p) => p.key === e.key.toLowerCase());
      if (idx !== -1) handlePadHit(idx);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const rank: 'S' | 'A' | 'B' | 'C' =
    score >= 2200 ? 'S' : score >= 1400 ? 'A' : score >= 750 ? 'B' : 'C';

  const moneyEarned =
    rank === 'S' ? 240000 : rank === 'A' ? 160000 : rank === 'B' ? 95000 : 45000;
  const fameGain = rank === 'S' ? 42 : rank === 'A' ? 28 : rank === 'B' ? 16 : 8;
  const statGain = rank === 'S' ? 4 : rank === 'A' ? 3 : 2;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-3xl game-frame rounded-3xl overflow-hidden relative">
        <div className="relative h-48 overflow-hidden">
          <HongKongBackdrop variant="coliseum" className="w-full h-full" />
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
              🎤 紅館 Live Encore 節奏互動舞台
            </span>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-black/60 text-white hover:bg-black cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          {artist && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
              <ArtistPortrait
                artistId={artist.id}
                size="lg"
                expression={combo >= 4 || phase === 'result' ? 'sparkle' : 'happy'}
                className="animate-breathe"
              />
            </div>
          )}
        </div>

        <div className="p-6 bg-[#0d0a1c]">
          {phase === 'pick' && (
            <div className="space-y-4 text-center">
              <h3 className="font-serif-hk text-2xl font-black text-white">挑選登台 Live 演出藝人</h3>
              <p className="text-xs text-slate-300">
                15 秒四面台閃燈節奏挑戰！點擊發光舞台（或按鍵盤 <span className="text-amber-300 font-bold">A / S / D / F</span>）累積連擊，即時賺取演出門票收益、人氣與舞台實力！（消耗 1 AP 及藝人 18 體力）
              </p>

              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {artists.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      sound.playClick();
                      setArtistId(a.id);
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border cursor-pointer ${
                      a.id === artistId
                        ? 'bg-amber-500/25 border-amber-400 text-white'
                        : 'bg-slate-900 border-white/10 text-slate-300'
                    }`}
                  >
                    <ArtistPortrait artistId={a.id} size="sm" className="w-8 h-8 rounded-lg" />
                    <div className="text-left">
                      <div className="text-xs font-black">{a.name}</div>
                      <div className="text-[10px] text-emerald-300">體力 {a.stamina}%</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                disabled={!artist || artist.stamina < 18}
                onClick={() => {
                  sound.playConfirm();
                  setScore(0);
                  setCombo(0);
                  setMaxCombo(0);
                  setTimeLeft(15);
                  setPhase('playing');
                }}
                className="game-btn-gold disabled:opacity-40 px-8 py-3 rounded-2xl text-slate-950 font-black text-base cursor-pointer mt-2"
              >
                {artist && artist.stamina < 18 ? '體力不足 18%，請先休養' : '🔥 燈光就位！開騷！'}
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="font-y2k font-black text-amber-300">SCORE: {score}</div>
                <div className="flex items-center gap-1.5 font-y2k font-black text-rose-400">
                  <Flame className="w-4 h-4" /> COMBO x{combo}
                </div>
                <div className="px-3 py-1 rounded-lg bg-rose-500/25 border border-rose-400 text-white font-y2k font-black">
                  {timeLeft}s
                </div>
              </div>

              <div className="text-center text-xs font-black text-amber-200 min-h-[1.25rem]">
                {flashText || '快點擊發光嘅四面台！或按鍵盤 A / S / D / F！'}
              </div>

              <div className="grid grid-cols-4 gap-3">
                {PADS.map((pad, idx) => {
                  const lit = idx === activePad;
                  return (
                    <button
                      key={pad.key}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handlePadHit(idx);
                      }}
                      className={`h-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer select-none ${
                        lit
                          ? 'scale-105 text-slate-950 font-black shadow-[0_0_35px_rgba(251,191,36,0.9)]'
                          : 'bg-slate-900/90 border-white/15 text-slate-400 hover:border-white/30'
                      }`}
                      style={
                        lit
                          ? { backgroundColor: pad.color, borderColor: '#ffffff' }
                          : undefined
                      }
                    >
                      <span className="font-y2k text-2xl font-black">{pad.label}</span>
                      <span className="text-xs font-bold">{pad.name}</span>
                      {lit && <Sparkles className="w-4 h-4 animate-ping" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'result' && (
            <div className="text-center space-y-4 animate-pop-bounce">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
              <div className="font-serif-hk text-3xl font-black text-white">
                演出評級：<span className="text-amber-300 font-y2k">{rank}</span> 級！全場萬人 Encore！
              </div>
              <div className="text-xs text-slate-300">
                總分 <span className="text-amber-300 font-bold">{score}</span> ・ 最高連擊{' '}
                <span className="text-rose-300 font-bold">{maxCombo} Combo</span>
              </div>

              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-emerald-400/40">
                  <div className="text-slate-400">門票分帳</div>
                  <div className="font-y2k font-black text-emerald-300 mt-1">+{formatHKD(moneyEarned)}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-pink-400/40">
                  <div className="text-slate-400">人氣急升</div>
                  <div className="font-y2k font-black text-pink-300 mt-1">+{fameGain}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-amber-400/40">
                  <div className="text-slate-400">唱功＆舞技</div>
                  <div className="font-y2k font-black text-amber-300 mt-1">+{statGain}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  sound.startTrack('harbour');
                  onComplete({
                    artistId: artist.id,
                    rank,
                    score,
                    maxCombo,
                    moneyEarned,
                    fameGain,
                    statGain,
                  });
                }}
                className="game-btn-gold px-8 py-3 rounded-2xl text-slate-950 font-black text-sm cursor-pointer"
              >
                收下紅館收益返回公司！
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
