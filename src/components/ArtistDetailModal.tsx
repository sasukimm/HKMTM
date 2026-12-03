import React from 'react';
import { Award, BookOpen, Gift, Heart, RefreshCw, Sparkles, X } from 'lucide-react';
import { ARTIST_STORYLINES } from '../data/artists';
import { GIFTS } from '../data/gigsAndTraining';
import type { Artist, StatKey } from '../types/game';
import { formatHKD, getArtistOverall } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

interface ArtistDetailModalProps {
  artist: Artist;
  inventoryGifts: Record<string, number>;
  companyMoney: number;
  onGiveGift: (artistId: Artist['id'], giftId: string) => void;
  onRenewContract: (artistId: Artist['id']) => void;
  onClose: () => void;
}

const STAT_META: { key: StatKey; label: string; color: string }[] = [
  { key: 'vocal', label: '唱功 Vocal', color: '#f59e0b' },
  { key: 'acting', label: '演技 Acting', color: '#38bdf8' },
  { key: 'charm', label: '儀態 Charm', color: '#ec4899' },
  { key: 'talent', label: '才藝 Talent', color: '#a855f7' },
  { key: 'wit', label: '口才 Wit', color: '#10b981' },
  { key: 'dance', label: '舞技 Dance', color: '#fb7185' },
];

export const ArtistDetailModal: React.FC<ArtistDetailModalProps> = ({
  artist,
  inventoryGifts,
  companyMoney,
  onGiveGift,
  onRenewContract,
  onClose,
}) => {
  const chapters = ARTIST_STORYLINES[artist.id];
  const renewalCost = Math.round(artist.signingFee * 0.55);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl glass-panel neon-border-gold rounded-3xl p-6 my-auto max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-4">
            <ArtistPortrait
              artistId={artist.id}
              size="lg"
              expression={artist.mood >= 75 ? 'happy' : artist.stress >= 70 ? 'stressed' : 'normal'}
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif-hk text-2xl md:text-3xl font-black text-white">{artist.name}</h2>
                <span className="text-xs text-slate-400 font-y2k">{artist.englishName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                  {artist.title}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5 max-w-xl leading-relaxed">{artist.bio}</p>
              <div className="flex flex-wrap gap-3 mt-2.5 text-xs">
                <span className="text-amber-300 font-bold">綜合評分 {getArtistOverall(artist)}</span>
                <span className="text-pink-300 font-bold">人氣 {artist.fame}</span>
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> 忠誠 {artist.loyalty}%
                </span>
                <span className="text-sky-300">合約尚餘 {artist.contractWeeksLeft} 週</span>
                <span className="text-slate-400">公司抽成 {Math.round(artist.revenueShare * 100)}%</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left: 6 Attributes + Unlocked Works */}
          <div className="md:col-span-6 space-y-5">
            <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 space-y-3">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">六大核心能力值</div>
              {STAT_META.map((s) => (
                <div key={s.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">{s.label}</span>
                    <span className="font-y2k font-bold text-white">{artist.stats[s.key]} / 100</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${artist.stats[s.key]}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Signature Works & Awards */}
            <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 space-y-3">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                演藝履歷＆解鎖代表作
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">唱片</div>
                  <div className="font-y2k font-black text-amber-300 text-base">{artist.worksCount.music}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">影視</div>
                  <div className="font-y2k font-black text-sky-300 text-base">{artist.worksCount.film}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">代言</div>
                  <div className="font-y2k font-black text-pink-300 text-base">{artist.worksCount.ad}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">紅館</div>
                  <div className="font-y2k font-black text-rose-300 text-base">{artist.worksCount.concert}</div>
                </div>
              </div>

              {artist.unlockedSignatures.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {artist.unlockedSignatures.map((song) => (
                    <span
                      key={song}
                      className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold"
                    >
                      ♪ 《{song}》
                    </span>
                  ))}
                </div>
              )}

              {artist.awardsWon.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {artist.awardsWon.map((aw, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-bold">
                      🏆 {aw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Storyline Progress + Gift Giving + Contract Renewal */}
          <div className="md:col-span-6 space-y-5">
            {/* Personal Storyline Progress */}
            <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                專屬個人故事線進度（{artist.storyProgress} / 4 章）
              </div>
              {chapters.map((ch) => {
                const done = artist.storyProgress >= ch.chapter;
                return (
                  <div
                    key={ch.chapter}
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                      done
                        ? 'bg-purple-500/15 border-purple-400/40 text-white'
                        : 'bg-slate-950/60 border-white/5 text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{ch.title}</div>
                      {!done && (
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          觸發條件：第 {ch.triggerCondition.minWeek} 週後
                          {ch.triggerCondition.minFame ? `・人氣達 ${ch.triggerCondition.minFame}` : ''}
                        </div>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                      {done ? '已完成' : '未解鎖'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Gift Giving */}
            <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-bold text-pink-300 flex items-center gap-1.5">
                <Gift className="w-4 h-4" />
                贈送禮物（可前往「香江地圖 → 銅鑼灣」購買更多禮物）
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GIFTS.map((gift) => {
                  const count = inventoryGifts[gift.id] || 0;
                  const isFav = artist.favoriteGiftId === gift.id;
                  return (
                    <button
                      key={gift.id}
                      disabled={count <= 0}
                      onClick={() => {
                        sound.playSuccess();
                        onGiveGift(artist.id, gift.id);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        count > 0
                          ? 'bg-pink-500/15 border-pink-400/40 hover:bg-pink-500/25 cursor-pointer'
                          : 'bg-slate-950/40 border-white/5 opacity-45 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span className="truncate">{gift.name}</span>
                        <span className="text-pink-300 ml-1">x{count}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {isFav ? '★ 本命最愛（1.5倍加成！）' : `忠誠+${gift.loyaltyBonus} 壓力-${gift.stressRelief}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contract Renewal */}
            <div className="rounded-2xl bg-slate-900/80 border border-amber-400/25 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 提前續約（+52週・忠誠 +15）
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">續約簽字費：{formatHKD(renewalCost)}</div>
              </div>
              <button
                disabled={companyMoney < renewalCost}
                onClick={() => {
                  sound.playConfirm();
                  onRenewContract(artist.id);
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                立即續約
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
