import React, { useState } from 'react';
import { Crown, Gift, Lock, Megaphone, Sparkles, UserPlus, X } from 'lucide-react';
import { GIFTS } from '../data/gigsAndTraining';
import type { Artist, ArtistId, GameState } from '../types/game';
import { formatHKD, getAgencyName, getArtistOverall, MAX_ROSTER } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

interface IllustratedCityMapProps {
  state: GameState;
  playerRosterCount: number;
  onSignArtist: (artistId: ArtistId) => void;
  onBuyGift: (giftId: string) => void;
  onCityAction: (locationId: 'tvb' | 'studio' | 'coliseum' | 'mongkok_hype' | 'mongkok_pr') => void;
  onReturnOffice: () => void;
}

type LandmarkId = 'office' | 'mongkok' | 'coliseum' | 'tvb' | 'studio' | 'causeway';

interface MapPin {
  id: LandmarkId;
  name: string;
  tag: string;
  x: string;
  y: string;
  color: string;
  emoji: string;
}

const MAP_PINS: MapPin[] = [
  { id: 'mongkok', name: '旺角西洋菜街', tag: '娛樂週刊・公關', x: '34%', y: '23%', color: '#22d3ee', emoji: '📰' },
  { id: 'office', name: '尖沙咀經理人總部', tag: '簽約巨星・星探', x: '24%', y: '47%', color: '#fbbf24', emoji: '🏢' },
  { id: 'coliseum', name: '紅磡香港體育館', tag: '申請紅館個唱', x: '57%', y: '43%', color: '#fb7185', emoji: '🎤' },
  { id: 'tvb', name: '將軍澳電視城', tag: '劇集・綜藝通告', x: '81%', y: '28%', color: '#38bdf8', emoji: '📺' },
  { id: 'studio', name: '中環金牌錄音室', tag: '白金唱片・才藝', x: '29%', y: '74%', color: '#c084fc', emoji: '🎹' },
  { id: 'causeway', name: '銅鑼灣時代廣場', tag: '購買星級禮物', x: '68%', y: '75%', color: '#f472b6', emoji: '🛍️' },
];

export const IllustratedCityMap: React.FC<IllustratedCityMapProps> = ({
  state,
  playerRosterCount,
  onSignArtist,
  onBuyGift,
  onCityAction,
  onReturnOffice,
}) => {
  const [openLoc, setOpenLoc] = useState<LandmarkId | null>(null);
  const nonPlayerArtists: Artist[] = Object.values(state.artists).filter((a) => a.agency !== 'player');
  const freeCount = nonPlayerArtists.filter((a) => a.agency === 'free').length;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070b1a]">
      {/* Stylized Illustrated 2000 Hong Kong Victoria Harbour Map SVG */}
      <svg
        viewBox="0 0 1200 680"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full absolute inset-0"
      >
        <defs>
          <radialGradient id="harbour-glow" cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#050816" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="kowloon-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b3a" />
            <stop offset="100%" stopColor="#311b47" />
          </linearGradient>
          <linearGradient id="hkisland-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#261a42" />
            <stop offset="100%" stopColor="#141129" />
          </linearGradient>
        </defs>

        {/* Victoria Harbour Water */}
        <rect width="1200" height="680" fill="url(#harbour-glow)" />

        {/* Subtle Map Grid Lines */}
        <g stroke="#38bdf8" strokeOpacity="0.08" strokeWidth="1">
          {[120, 240, 360, 480, 600].map((y) => (
            <line key={y} x1="0" y1={y} x2="1200" y2={y} />
          ))}
          {[200, 400, 600, 800, 1000].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="680" />
          ))}
        </g>

        {/* Kowloon Peninsula & Tseung Kwan O */}
        <path
          d="M0 0 L1200 0 L1200 355 Q1070 390 960 330 Q840 270 760 335 Q670 385 570 365 Q480 410 395 360 Q280 315 170 345 L0 310 Z"
          fill="url(#kowloon-land)"
          stroke="#f59e0b"
          strokeOpacity="0.45"
          strokeWidth="3"
        />

        {/* Hong Kong Island */}
        <path
          d="M120 520 Q280 445 450 475 Q640 445 810 495 Q950 535 1040 680 L80 680 Z"
          fill="url(#hkisland-land)"
          stroke="#ec4899"
          strokeOpacity="0.5"
          strokeWidth="3"
        />

        {/* Cross-Harbour Tunnel & MTR Glowing Lines */}
        <path d="M475 340 Q510 420 560 490" stroke="#fbbf24" strokeWidth="3" strokeDasharray="7 6" opacity="0.55" fill="none" />
        <path d="M410 175 L465 320 L435 505 L735 510" stroke="#ef4444" strokeWidth="2.5" opacity="0.45" fill="none" />
        <path d="M475 315 L695 295 L970 235" stroke="#38bdf8" strokeWidth="2.5" opacity="0.45" fill="none" />

        {/* Harbour Water Shimmer + Animated Star Ferry */}
        <g opacity="0.5">
          <rect x="260" y="405" width="90" height="3" rx="2" fill="#38bdf8" />
          <rect x="640" y="418" width="120" height="3" rx="2" fill="#f472b6" />
          <rect x="480" y="435" width="70" height="3" rx="2" fill="#fbbf24" />
        </g>

        <g className="animate-ferry">
          <rect x="465" y="400" width="38" height="12" rx="5" fill="#f8fafc" stroke="#10b981" strokeWidth="2" />
          <circle cx="484" cy="406" r="2.5" fill="#fbbf24" />
        </g>

        {/* District Watermark Labels */}
        <text x="150" y="130" fill="#ffffff" opacity="0.12" fontSize="34" fontWeight="900">九龍 KOWLOON</text>
        <text x="515" y="432" fill="#7dd3fc" opacity="0.22" fontSize="18" fontWeight="800" letterSpacing="6">
          維多利亞港 VICTORIA HARBOUR
        </text>
        <text x="200" y="615" fill="#ffffff" opacity="0.12" fontSize="32" fontWeight="900">香港島 HONG KONG ISLAND</text>
      </svg>

      {/* Top Map HUD Banner */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-4 pointer-events-none">
        <div className="game-hud-plate rounded-2xl px-4 py-2 pointer-events-auto flex items-center gap-4">
          <div>
            <div className="text-[10px] font-y2k text-amber-300 tracking-widest">HONG KONG 2000 WORLD MAP</div>
            <div className="font-serif-hk text-lg font-black text-white">香江演藝地圖・點擊地標前往</div>
          </div>
          <div className="h-8 w-px bg-white/15" />
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-300">本週行動點：</span>
            {[0, 1].map((i) => (
              <span
                key={i}
                className={`w-3.5 h-3.5 rotate-45 border ${
                  i < state.actionPoints
                    ? 'bg-amber-400 border-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                    : 'bg-slate-800 border-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onReturnOffice();
          }}
          className="pointer-events-auto game-btn-dock px-4 py-2.5 rounded-xl text-xs font-black text-amber-200 cursor-pointer"
        >
          ← 返回尖沙咀辦公室
        </button>
      </div>

      {/* Glowing Interactive Landmark Pins */}
      {MAP_PINS.map((pin) => (
        <button
          key={pin.id}
          onClick={() => {
            sound.playConfirm();
            setOpenLoc(pin.id);
          }}
          style={{ left: pin.x, top: pin.y }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer focus:outline-none"
        >
          {/* Pulsing Ring */}
          <span
            className="absolute inset-0 -m-2 rounded-full animate-ping opacity-35 pointer-events-none"
            style={{ backgroundColor: pin.color }}
          />
          <div
            className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-[#0e0c1f]/95 border-2 shadow-[0_8px_28px_rgba(0,0,0,0.8)] group-hover:scale-110 transition-transform"
            style={{ borderColor: pin.color }}
          >
            <span className="text-base sm:text-xl">{pin.emoji}</span>
            <div className="text-left">
              <div className="text-[11px] sm:text-xs font-black text-white whitespace-nowrap flex items-center gap-1">
                {pin.name}
                {pin.id === 'office' && freeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black">
                    {freeCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:block text-[10px] font-bold whitespace-nowrap" style={{ color: pin.color }}>
                {pin.tag}
              </div>
            </div>
          </div>
        </button>
      ))}

      {/* Location Interaction Modal Drawer */}
      {openLoc && (
        <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl game-frame rounded-3xl p-6 max-h-[84vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-amber-400/25 pb-3 mb-4">
              <h3 className="font-serif-hk text-2xl font-black text-amber-200">
                {MAP_PINS.find((p) => p.id === openLoc)?.emoji}{' '}
                {MAP_PINS.find((p) => p.id === openLoc)?.name}
              </h3>
              <button
                onClick={() => setOpenLoc(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {openLoc === 'office' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-300">
                  目前旗下藝人 <span className="text-amber-300 font-bold">{playerRosterCount} / {MAX_ROSTER}</span> 位。自由身巨星可直接簽約，對手合約屆滿後即可出手搶人！
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {nonPlayerArtists.map((a) => {
                    const isFree = a.agency === 'free';
                    const canAfford = state.money >= a.signingFee;
                    const hasSlot = playerRosterCount < MAX_ROSTER;
                    return (
                      <div key={a.id} className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/10 flex flex-col justify-between gap-3">
                        <div className="flex gap-3">
                          <ArtistPortrait artistId={a.id} size="md" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-white text-base">{a.name}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isFree ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                                {isFree ? '自由身' : getAgencyName(a.agency, state.companyName)}
                              </span>
                            </div>
                            <div className="text-[11px] text-amber-300 mt-0.5">{a.specialty}</div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              綜合 {getArtistOverall(a)} ・ 人氣 {a.fame} ・ 週薪 {formatHKD(a.weeklySalary)}
                            </div>
                            {!isFree && <div className="text-[10px] text-rose-300 mt-0.5">尚餘 {a.contractWeeksLeft} 週約滿</div>}
                          </div>
                        </div>
                        <button
                          disabled={!isFree || !canAfford || !hasSlot}
                          onClick={() => {
                            sound.playSuccess();
                            onSignArtist(a.id);
                          }}
                          className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
                            isFree && canAfford && hasSlot
                              ? 'game-btn-gold text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isFree ? (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              {!hasSlot ? '旗下已滿4人' : !canAfford ? `資金不足（需 ${formatHKD(a.signingFee)}）` : `簽約加盟（${formatHKD(a.signingFee)}）`}
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" /> 對手合約鎖定中
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {openLoc === 'causeway' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GIFTS.map((gift) => {
                  const owned = state.inventoryGifts[gift.id] || 0;
                  const canAfford = state.money >= gift.price;
                  return (
                    <div key={gift.id} className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-white flex items-center gap-1.5">
                            <Gift className="w-4 h-4 text-pink-400" /> {gift.name}
                          </span>
                          <span className="text-xs text-amber-300 font-bold">{formatHKD(gift.price)}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{gift.description}</p>
                        <div className="text-[11px] text-emerald-300 mt-1">忠誠 +{gift.loyaltyBonus} ・ 壓力 -{gift.stressRelief}</div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <span className="text-xs text-slate-400">庫存：{owned}</span>
                        <button
                          disabled={!canAfford}
                          onClick={() => {
                            sound.playConfirm();
                            onBuyGift(gift.id);
                          }}
                          className={`px-4 py-1.5 rounded-lg text-xs font-black ${canAfford ? 'bg-pink-500 text-white hover:bg-pink-400 cursor-pointer' : 'bg-slate-800 text-slate-500'}`}
                        >
                          購買
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {openLoc === 'tvb' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-200 leading-relaxed">
                  帶埋港式蛋撻同絲襪奶茶去將軍澳電視城探班，即時同監製傾妥全新劇集或綜藝通告，並提升公司聲望！
                </p>
                <button
                  disabled={state.actionPoints < 1}
                  onClick={() => {
                    sound.playSuccess();
                    onCityAction('tvb');
                    setOpenLoc(null);
                  }}
                  className="game-btn-gold disabled:opacity-40 px-6 py-3 rounded-xl text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> 消耗 1 AP：拜訪電視城監製（新增影視通告＋聲望 +15）
                </button>
              </div>
            )}

            {openLoc === 'studio' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-200 leading-relaxed">
                  造訪中環金牌錄音室與林夕、黃偉文級創作人交流！即時引入高階白金唱片通告，並讓全體旗下藝人才藝 +2！
                </p>
                <button
                  disabled={state.actionPoints < 1}
                  onClick={() => {
                    sound.playSuccess();
                    onCityAction('studio');
                    setOpenLoc(null);
                  }}
                  className="game-btn-gold disabled:opacity-40 px-6 py-3 rounded-xl text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> 消耗 1 AP：洽談金牌唱片製作（新增大碟通告＋全員才藝 +2）
                </button>
              </div>
            )}

            {openLoc === 'coliseum' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-200 leading-relaxed">
                  紅館四面台係每個香港歌手嘅終極聖殿！公司聲望達 220 即可入紙申請檔期，在通告中心解鎖 S 級《紅磡體育館四面台個人演唱會》！
                </p>
                <button
                  disabled={state.actionPoints < 1 || state.reputation < 220}
                  onClick={() => {
                    sound.playAwardFanfare();
                    onCityAction('coliseum');
                    setOpenLoc(null);
                  }}
                  className="game-btn-gold disabled:opacity-40 px-6 py-3 rounded-xl text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  {state.reputation < 220 ? `需公司聲望 220（現有 ${state.reputation}）` : '消耗 1 AP：入紙申請紅館個唱檔期！'}
                </button>
              </div>
            )}

            {openLoc === 'mongkok' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  disabled={state.actionPoints < 1 || state.money < 120000}
                  onClick={() => {
                    sound.playConfirm();
                    onCityAction('mongkok_hype');
                    setOpenLoc(null);
                  }}
                  className="p-4 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400/60 hover:bg-cyan-500/30 disabled:opacity-40 text-left cursor-pointer"
                >
                  <div className="font-black text-white text-sm flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-cyan-300" /> 全港娛樂雜誌封面大造勢
                  </div>
                  <div className="text-xs text-cyan-200 mt-1">花費 HK$120,000 ＋ 1 AP</div>
                  <div className="text-xs text-slate-200 mt-1">全體藝人人氣 +25・公司聲望 +22</div>
                </button>

                <button
                  disabled={state.actionPoints < 1 || state.money < 90000}
                  onClick={() => {
                    sound.playConfirm();
                    onCityAction('mongkok_pr');
                    setOpenLoc(null);
                  }}
                  className="p-4 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400/60 hover:bg-emerald-500/30 disabled:opacity-40 text-left cursor-pointer"
                >
                  <div className="font-black text-white text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-300" /> 公關護航＆壓低八卦緋聞
                  </div>
                  <div className="text-xs text-emerald-200 mt-1">花費 HK$90,000 ＋ 1 AP</div>
                  <div className="text-xs text-slate-200 mt-1">全體壓力 -18・心情 +15・忠誠 +5</div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
