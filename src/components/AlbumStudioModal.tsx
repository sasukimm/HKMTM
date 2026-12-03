import React, { useState } from 'react';
import { Disc3, Sparkles, Dices, X, TrendingUp } from 'lucide-react';
import type { Artist, ArtistId, StatKey } from '../types/game';
import { formatHKD } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

export interface CustomAlbumResult {
  artistId: ArtistId;
  songTitle: string;
  genreName: string;
  cost: number;
  revenue: number;
  fameGain: number;
  repGain: number;
  chartScore: number;
  certification: '雙白金神曲' | '白金唱片' | '金唱片' | '口碑佳作';
}

interface AlbumStudioModalProps {
  artists: Artist[];
  companyMoney: number;
  onRelease: (result: CustomAlbumResult) => void;
  onClose: () => void;
}

const RANDOM_TITLES = [
  '維港失眠夜',
  '千禧最後一班電車',
  '霓虹告白',
  '旺角雨夜情歌',
  '星光四面台',
  '二零零零年的約定',
  '紅綠燈下的勇氣',
  '玻璃鞋與結他',
  '時代廣場的倒數',
  '深夜電台點唱機',
];

const GENRES: { id: string; name: string; stat: StatKey; statLabel: string; desc: string }[] = [
  { id: 'ballad', name: '慘情 K 歌', stat: 'vocal', statLabel: '唱功', desc: '全港卡拉OK必點大熱，極度考驗唱功與情感爆發！' },
  { id: 'electro', name: '電音舞曲', stat: 'dance', statLabel: '舞技', desc: '引領千禧 Disco 潮流，舞技與儀態越高越爆紅！' },
  { id: 'rock', name: '叛逆搖滾', stat: 'talent', statLabel: '才藝', desc: '結他炸裂年輕市場，才藝創作力越高口碑越神！' },
  { id: 'cinematic', name: '影視金曲', stat: 'acting', statLabel: '演技', desc: '戲劇張力十足，適合影歌雙棲巨星跨界吸粉！' },
];

const PRODUCERS = [
  { id: 'linxi', name: '林夕式金牌詞神團隊', cost: 160000, qualityBonus: 24, desc: '字字珠璣，衝擊年度至尊金曲首選' },
  { id: 'wyman', name: '黃偉文式前衛潮流班底', cost: 140000, qualityBonus: 20, desc: '話題度爆燈，時尚與個性滿分' },
  { id: 'mark', name: '雷頌德式千禧電音監製', cost: 130000, qualityBonus: 18, desc: '節奏洗腦，橫掃各大舞池與榜單' },
  { id: 'indie', name: '中環獨立錄音班底', cost: 65000, qualityBonus: 8, desc: '成本相宜，新星試水溫之選' },
];

const PROMOS = [
  { id: 'radio', name: '四大電台標準派台', cost: 30000, mult: 1.0 },
  { id: 'mtr', name: '港鐵站大燈箱＋HMV專櫃', cost: 110000, mult: 1.38 },
  { id: 'tv', name: '全港電視黃金廣告轟炸', cost: 220000, mult: 1.78 },
];

export const AlbumStudioModal: React.FC<AlbumStudioModalProps> = ({
  artists,
  companyMoney,
  onRelease,
  onClose,
}) => {
  const [artistId, setArtistId] = useState<ArtistId>(artists[0]?.id || 'joey');
  const [songTitle, setSongTitle] = useState('維港失眠夜');
  const [genreId, setGenreId] = useState('ballad');
  const [producerId, setProducerId] = useState('linxi');
  const [promoId, setPromoId] = useState('mtr');
  const [result, setResult] = useState<CustomAlbumResult | null>(null);

  const artist = artists.find((a) => a.id === artistId) || artists[0];
  const genre = GENRES.find((g) => g.id === genreId)!;
  const producer = PRODUCERS.find((p) => p.id === producerId)!;
  const promo = PROMOS.find((p) => p.id === promoId)!;

  const totalCost = producer.cost + promo.cost;
  const canAfford = companyMoney >= totalCost && songTitle.trim().length > 0;

  const handleProduce = () => {
    if (!artist || !canAfford) return;
    sound.playAwardFanfare();

    const coreStat = artist.stats[genre.stat];
    const vocalBonus = artist.stats.vocal * 0.45;
    const talentBonus = artist.stats.talent * 0.35;
    const rawScore = coreStat * 0.9 + vocalBonus + talentBonus + producer.qualityBonus + (Math.random() * 18 - 5);
    const chartScore = Math.round((rawScore * 6.2 + artist.fame * 0.6) * promo.mult);

    const certification: CustomAlbumResult['certification'] =
      chartScore >= 1020
        ? '雙白金神曲'
        : chartScore >= 860
          ? '白金唱片'
          : chartScore >= 700
            ? '金唱片'
            : '口碑佳作';

    const revenue = Math.round(chartScore * 460 * artist.revenueShare);
    const fameGain = Math.round(chartScore / 13);
    const repGain = Math.round(chartScore / 34);

    setResult({
      artistId: artist.id,
      songTitle: songTitle.trim(),
      genreName: genre.name,
      cost: totalCost,
      revenue,
      fameGain,
      repGain,
      chartScore,
      certification,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-4xl game-frame rounded-3xl overflow-hidden max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-black/45 border-b border-amber-400/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Disc3 className="w-6 h-6 text-amber-400 animate-spin" style={{ animationDuration: '5s' }} />
            <div>
              <h2 className="font-serif-hk text-xl font-black text-white">自訂唱片製作室・打造千禧神曲</h2>
              <p className="text-[11px] text-amber-200/80">自訂歌名、曲風、監製班底與宣傳攻勢，即時派台空降香港流行榜！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!result ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Artist + Song Name + Genre */}
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <div className="text-xs font-bold text-amber-300 mb-2">1. 選擇主唱藝人</div>
                  <div className="flex flex-wrap gap-2">
                    {artists.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          sound.playClick();
                          setArtistId(a.id);
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                          a.id === artistId
                            ? 'bg-amber-500/25 border-amber-400 text-white'
                            : 'bg-slate-900/80 border-white/10 text-slate-300'
                        }`}
                      >
                        <ArtistPortrait artistId={a.id} size="sm" className="w-7 h-7 rounded-lg" />
                        <span className="text-xs font-black">{a.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-amber-300 mb-1.5">2. 自訂主打單曲／大碟名稱</div>
                  <div className="flex gap-2">
                    <input
                      value={songTitle}
                      onChange={(e) => setSongTitle(e.target.value)}
                      maxLength={14}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-400/35 text-white font-bold text-sm focus:border-amber-300 focus:outline-none"
                      placeholder="輸入你的千禧金曲歌名..."
                    />
                    <button
                      onClick={() => {
                        sound.playClick();
                        setSongTitle(RANDOM_TITLES[Math.floor(Math.random() * RANDOM_TITLES.length)]);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Dices className="w-4 h-4" /> 靈感
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-amber-300 mb-2">3. 選擇音樂風格（對應藝人核心屬性）</div>
                  <div className="grid grid-cols-2 gap-2">
                    {GENRES.map((g) => {
                      const active = g.id === genreId;
                      const statVal = artist ? artist.stats[g.stat] : 0;
                      return (
                        <button
                          key={g.id}
                          onClick={() => {
                            sound.playClick();
                            setGenreId(g.id);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-white'
                              : 'bg-slate-900/80 border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-black">
                            <span>{g.name}</span>
                            <span className="text-amber-300">{g.statLabel} {statVal}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 leading-snug">{g.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Producer + Promo + Launch */}
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <div className="text-xs font-bold text-amber-300 mb-2">4. 聘請金牌監製／詞人</div>
                  <div className="space-y-2">
                    {PRODUCERS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          sound.playClick();
                          setProducerId(p.id);
                        }}
                        className={`w-full p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                          p.id === producerId
                            ? 'bg-purple-500/25 border-purple-400 text-white'
                            : 'bg-slate-900/80 border-white/10 text-slate-300'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-black">{p.name}</div>
                          <div className="text-[10px] text-slate-400">{p.desc}</div>
                        </div>
                        <span className="text-xs font-y2k font-bold text-amber-300">{formatHKD(p.cost)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-amber-300 mb-2">5. 發行宣傳攻勢</div>
                  <div className="grid grid-cols-3 gap-2">
                    {PROMOS.map((pr) => (
                      <button
                        key={pr.id}
                        onClick={() => {
                          sound.playClick();
                          setPromoId(pr.id);
                        }}
                        className={`p-2.5 rounded-xl border text-center cursor-pointer ${
                          pr.id === promoId
                            ? 'bg-rose-500/25 border-rose-400 text-white'
                            : 'bg-slate-900/80 border-white/10 text-slate-300'
                        }`}
                      >
                        <div className="text-[11px] font-black">{pr.name}</div>
                        <div className="text-[11px] text-amber-300 font-y2k mt-1">{formatHKD(pr.cost)}</div>
                        <div className="text-[10px] text-emerald-300">熱度 x{pr.mult}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400">總製作及宣傳預算</div>
                    <div className={`font-y2k text-lg font-black ${canAfford ? 'text-amber-300' : 'text-rose-400'}`}>
                      {formatHKD(totalCost)}
                    </div>
                  </div>
                  <button
                    disabled={!canAfford}
                    onClick={handleProduce}
                    className="game-btn-gold disabled:opacity-40 px-6 py-3 rounded-2xl text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    正式錄製並派台發行！
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Animated Release Reveal */
            <div className="py-4 text-center space-y-5 animate-pop-bounce">
              <div className="relative inline-flex items-center justify-center">
                <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-1.5 animate-spin" style={{ animationDuration: '6s' }}>
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center">
                    <ArtistPortrait artistId={result.artistId} size="lg" expression="sparkle" className="rounded-full" />
                  </div>
                </div>
              </div>

              <div>
                <span className="px-4 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs">
                  💿 榮獲【{result.certification}】認證！
                </span>
                <h3 className="font-serif-hk text-3xl font-black text-white mt-3">
                  {artist?.name}《{result.songTitle}》強勢派台！
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  曲風：{result.genreName} ・ 流行榜首週指數 <span className="text-amber-300 font-y2k font-bold">{result.chartScore} pt</span>
                </p>
              </div>

              <div className="max-w-lg mx-auto grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-900/90 border border-emerald-400/40">
                  <div className="text-slate-400">唱片分帳收入</div>
                  <div className="font-y2k font-black text-emerald-300 text-base mt-1">+{formatHKD(result.revenue)}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/90 border border-pink-400/40">
                  <div className="text-slate-400">藝人人氣暴升</div>
                  <div className="font-y2k font-black text-pink-300 text-base mt-1 flex items-center justify-center gap-1">
                    <TrendingUp className="w-4 h-4" /> +{result.fameGain}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/90 border border-amber-400/40">
                  <div className="text-slate-400">公司聲望</div>
                  <div className="font-y2k font-black text-amber-300 text-base mt-1">+{result.repGain}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  sound.playSuccess();
                  onRelease(result);
                }}
                className="game-btn-gold px-8 py-3 rounded-2xl text-slate-950 font-black text-sm cursor-pointer"
              >
                收下收益並打入香港流行榜！
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
