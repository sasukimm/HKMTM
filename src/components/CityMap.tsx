import React, { useState } from 'react';
import { MapPin, Sparkles, Gift, Megaphone, UserPlus, Lock, Crown } from 'lucide-react';
import { CITY_LOCATIONS, GIFTS } from '../data/gigsAndTraining';
import type { Artist, ArtistId, GameState } from '../types/game';
import { formatHKD, getAgencyName, getArtistOverall, MAX_ROSTER } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

interface CityMapProps {
  state: GameState;
  playerRosterCount: number;
  onSignArtist: (artistId: ArtistId) => void;
  onBuyGift: (giftId: string) => void;
  onCityAction: (locationId: 'tvb' | 'studio' | 'coliseum' | 'mongkok_hype' | 'mongkok_pr') => void;
}

export const CityMap: React.FC<CityMapProps> = ({
  state,
  playerRosterCount,
  onSignArtist,
  onBuyGift,
  onCityAction,
}) => {
  const [activeLoc, setActiveLoc] = useState<string>('office');
  const allArtists: Artist[] = Object.values(state.artists);
  const nonPlayerArtists = allArtists.filter((a) => a.agency !== 'player');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: 6 Hong Kong Districts */}
      <div className="lg:col-span-5 space-y-3">
        <div className="glass-panel rounded-2xl p-4 border border-amber-400/30 flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-300 font-bold">2000 香江地圖自由行程</div>
            <div className="text-xs text-slate-400 mt-0.5">本週剩餘外訪行動點數（AP）</div>
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 1].map((i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full border ${
                  i < state.actionPoints
                    ? 'bg-amber-400 border-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.8)]'
                    : 'bg-slate-800 border-slate-700'
                }`}
              />
            ))}
            <span className="ml-1.5 font-y2k font-bold text-amber-300">{state.actionPoints}/2</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {CITY_LOCATIONS.map((loc) => {
            const selected = activeLoc === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => {
                  sound.playClick();
                  setActiveLoc(loc.id);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  selected
                    ? 'glass-panel border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-900/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" style={{ color: loc.accent }} />
                    <span className="font-black text-white text-sm">{loc.name}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">{loc.district}</span>
                </div>
                <div className="text-xs font-bold mt-1" style={{ color: loc.accent }}>
                  {loc.subtitle}
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{loc.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Location Action Panel */}
      <div className="lg:col-span-7 glass-panel neon-border-gold rounded-3xl p-5 md:p-6">
        {activeLoc === 'office' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-serif-hk text-xl font-black text-white">尖沙咀總部・千禧巨星招攬名冊</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  目前旗下藝人：{playerRosterCount} / {MAX_ROSTER} 位 ・ 自由身藝人可直接簽約，對手旗下藝人於約滿後將開放搶人！
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {nonPlayerArtists.map((a) => {
                const isFree = a.agency === 'free';
                const canAfford = state.money >= a.signingFee;
                const hasSlot = playerRosterCount < MAX_ROSTER;
                return (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between gap-3"
                  >
                    <div className="flex gap-3">
                      <ArtistPortrait artistId={a.id} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-black text-white text-base">{a.name}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isFree
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                            }`}
                          >
                            {isFree ? '自由身' : getAgencyName(a.agency, state.companyName)}
                          </span>
                        </div>
                        <div className="text-[11px] text-amber-300 mt-0.5">{a.specialty}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          綜合 {getArtistOverall(a)} ・ 人氣 {a.fame} ・ 週薪 {formatHKD(a.weeklySalary)}
                        </div>
                        {!isFree && (
                          <div className="text-[10px] text-rose-300/90 mt-1">
                            合約尚餘 {a.contractWeeksLeft} 週（約滿後將回復自由身）
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      disabled={!isFree || !canAfford || !hasSlot}
                      onClick={() => {
                        sound.playSuccess();
                        onSignArtist(a.id);
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                        isFree && canAfford && hasSlot
                          ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 hover:brightness-110 cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isFree ? (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          {!hasSlot
                            ? '旗下已滿 4 人'
                            : !canAfford
                              ? `資金不足（需 ${formatHKD(a.signingFee)}）`
                              : `簽下合約（簽約金 ${formatHKD(a.signingFee)}）`}
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          對手合約鎖定中
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeLoc === 'causeway' && (
          <div className="space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h3 className="font-serif-hk text-xl font-black text-white">銅鑼灣時代廣場・星級禮品專櫃</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                買禮物送給旗下藝人可大幅提升忠誠度與心情、減輕壓力；送到最愛禮物更有 1.5 倍加成！（不消耗行動點）
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GIFTS.map((gift) => {
                const owned = state.inventoryGifts[gift.id] || 0;
                const canAfford = state.money >= gift.price;
                return (
                  <div key={gift.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-white flex items-center gap-1.5">
                          <Gift className="w-4 h-4 text-pink-400" />
                          {gift.name}
                        </span>
                        <span className="text-xs text-amber-300 font-bold">{formatHKD(gift.price)}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{gift.description}</p>
                      <div className="text-[11px] text-emerald-300 mt-1.5">
                        忠誠 +{gift.loyaltyBonus} ・ 壓力 -{gift.stressRelief} ・ 心情 +{gift.moodBonus}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <span className="text-xs text-slate-400">庫存：{owned} 件</span>
                      <button
                        disabled={!canAfford}
                        onClick={() => {
                          sound.playConfirm();
                          onBuyGift(gift.id);
                        }}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                          canAfford
                            ? 'bg-pink-500 text-white hover:bg-pink-400 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        購買
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(activeLoc === 'tvb' || activeLoc === 'studio' || activeLoc === 'coliseum' || activeLoc === 'mongkok') && (
          <div className="space-y-5">
            {activeLoc === 'tvb' && (
              <>
                <h3 className="font-serif-hk text-2xl font-black text-sky-300">將軍澳電視城・高層拜訪</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  親自帶埋蛋撻同奶茶去電視城製作部拜訪監製，打好關係可以即時為「通告中心」刷出高品質劇集或綜藝通告，同時提升公司業界聲望！
                </p>
                <button
                  disabled={state.actionPoints < 1}
                  onClick={() => {
                    sound.playSuccess();
                    onCityAction('tvb');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  消耗 1 AP：拜訪電視城監製（刷新劇集/綜藝通告＋聲望 +15）
                </button>
              </>
            )}

            {activeLoc === 'studio' && (
              <>
                <h3 className="font-serif-hk text-2xl font-black text-purple-300">中環金牌錄音室・洽談派台企劃</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  與林夕、黃偉文、雷頌德式金牌創作人洽談合作！消耗 1 點行動力即可於通告中心引入全新 A 級白金唱片或概念 EP 通告，並讓全體旗下藝人才藝 +2！
                </p>
                <button
                  disabled={state.actionPoints < 1}
                  onClick={() => {
                    sound.playSuccess();
                    onCityAction('studio');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-purple-500 hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  消耗 1 AP：洽談金牌唱片製作（新增高階音樂通告＋全員才藝 +2）
                </button>
              </>
            )}

            {activeLoc === 'coliseum' && (
              <>
                <h3 className="font-serif-hk text-2xl font-black text-rose-300 flex items-center gap-2">
                  <Crown className="w-6 h-6 text-amber-400" />
                  紅磡香港體育館・申請四面台檔期
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  紅館個唱係香港藝人最高榮耀！只要公司聲望達 220 以上，即可消耗 1 點行動力正式向康文署入紙申請紅館檔期，在通告中心解鎖 S 級《紅磡體育館四面台個人演唱會》通告（單場進帳高達數百萬港元）！
                </p>
                <button
                  disabled={state.actionPoints < 1 || state.reputation < 220}
                  onClick={() => {
                    sound.playAwardFanfare();
                    onCityAction('coliseum');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-500 hover:brightness-110 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  {state.reputation < 220
                    ? `需公司聲望 220 才可入紙申請（目前 ${state.reputation}）`
                    : '消耗 1 AP：入紙申請紅館個唱檔期（新增 S 級紅館演唱會通告）'}
                </button>
              </>
            )}

            {activeLoc === 'mongkok' && (
              <>
                <h3 className="font-serif-hk text-2xl font-black text-cyan-300">旺角報攤＆娛樂週刊社・公關操作</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  在千禧香港娛樂圈，掌握雜誌頭條與公關風向至關重要！你可以動用資金進行正面宣傳造勢，或替旗下藝人全面減壓清洗負評。
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    disabled={state.actionPoints < 1 || state.money < 120000}
                    onClick={() => {
                      sound.playConfirm();
                      onCityAction('mongkok_hype');
                    }}
                    className="p-4 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 hover:bg-cyan-500/30 disabled:opacity-40 text-left cursor-pointer"
                  >
                    <div className="font-black text-white text-sm flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-cyan-300" />
                      全港報章雜誌封面造勢
                    </div>
                    <div className="text-xs text-cyan-200 mt-1">花費 HK$120,000 ＋ 1 AP</div>
                    <div className="text-xs text-slate-300 mt-1">全體旗下藝人人氣 +25、公司聲望 +22</div>
                  </button>

                  <button
                    disabled={state.actionPoints < 1 || state.money < 90000}
                    onClick={() => {
                      sound.playConfirm();
                      onCityAction('mongkok_pr');
                    }}
                    className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 hover:bg-emerald-500/30 disabled:opacity-40 text-left cursor-pointer"
                  >
                    <div className="font-black text-white text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-300" />
                      全體公關護航＆壓低八卦
                    </div>
                    <div className="text-xs text-emerald-200 mt-1">花費 HK$90,000 ＋ 1 AP</div>
                    <div className="text-xs text-slate-300 mt-1">全體旗下藝人壓力 -18、心情 +15、忠誠 +5</div>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
