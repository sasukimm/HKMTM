import React, { useState } from 'react';
import { Briefcase, Disc3, Film, Tv, Megaphone, Crown, AlertTriangle, Check } from 'lucide-react';
import type { Artist, ArtistId, Gig, GigCategory, StatKey } from '../types/game';
import { checkGigEligibility, formatHKD } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

interface GigCenterProps {
  gigs: Gig[];
  artists: Artist[];
  onBookGig: (artistId: ArtistId, gigId: string) => void;
}

const STAT_LABELS: Record<StatKey, string> = {
  vocal: '唱功',
  acting: '演技',
  charm: '儀態',
  talent: '才藝',
  wit: '口才',
  dance: '舞技',
};

const TIER_STYLES = {
  S: 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950',
  A: 'bg-purple-500/30 text-purple-200 border border-purple-400/50',
  B: 'bg-sky-500/25 text-sky-200 border border-sky-400/40',
  C: 'bg-slate-700/80 text-slate-200',
};

export const GigCenter: React.FC<GigCenterProps> = ({ gigs, artists, onBookGig }) => {
  const [filter, setFilter] = useState<'all' | GigCategory>('all');
  const [selectedArtistId, setSelectedArtistId] = useState<ArtistId>(artists[0]?.id || 'joey');

  const selectedArtist = artists.find((a) => a.id === selectedArtistId) || artists[0];
  const filteredGigs = filter === 'all' ? gigs : gigs.filter((g) => g.category === filter);

  const catIcon = (cat: GigCategory) => {
    switch (cat) {
      case 'music':
        return <Disc3 className="w-4 h-4 text-amber-400" />;
      case 'film':
        return <Film className="w-4 h-4 text-rose-400" />;
      case 'ad':
        return <Megaphone className="w-4 h-4 text-pink-400" />;
      case 'concert':
        return <Crown className="w-4 h-4 text-yellow-300" />;
      default:
        return <Tv className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Artist Selector Bar */}
      <div className="glass-panel neon-border-gold rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
            <Briefcase className="w-4 h-4" />
            選擇接通告的旗下藝人
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {artists.map((a) => {
              const active = selectedArtist?.id === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedArtistId(a.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-slate-900/70 border-white/10 text-slate-300 hover:border-white/30'
                  }`}
                >
                  <ArtistPortrait artistId={a.id} size="sm" className="w-7 h-7 rounded-lg" />
                  <span className="text-xs font-bold">{a.name}</span>
                  {a.activeGig && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200">
                      忙碌中
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all' as const, label: '全部通告' },
            { id: 'music' as const, label: '唱片音樂' },
            { id: 'film' as const, label: '電影劇集' },
            { id: 'ad' as const, label: '廣告代言' },
            { id: 'variety' as const, label: '綜藝商演' },
            { id: 'concert' as const, label: '紅館個唱' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setFilter(tab.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gig Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredGigs.map((gig) => {
          const elig = selectedArtist ? checkGigEligibility(selectedArtist, gig) : { ok: false, reasons: [] };
          const busy = !!selectedArtist?.activeGig;
          const canBook = elig.ok && !busy;

          return (
            <div
              key={gig.id}
              className={`glass-panel rounded-2xl p-4 border flex flex-col justify-between gap-3.5 transition-all ${
                gig.tier === 'S'
                  ? 'border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.18)]'
                  : 'border-white/10 hover:border-white/25'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {catIcon(gig.category)}
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${TIER_STYLES[gig.tier]}`}>
                      {gig.tier} 級
                    </span>
                  </div>
                  <span className="text-xs font-black text-emerald-300">{formatHKD(gig.pay)}</span>
                </div>

                <h3 className="text-base font-black text-white mt-2">{gig.title}</h3>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  出品方：{gig.client} ・ 需時 {gig.slotsRequired} 個排程段
                </div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{gig.description}</p>

                {/* Requirements */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-white/10 text-[10px] text-amber-200">
                    人氣獎勵 +{gig.fameReward}
                  </span>
                  {gig.reqFame > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] ${
                        selectedArtist && selectedArtist.fame >= gig.reqFame
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      需人氣 {gig.reqFame}
                    </span>
                  )}
                  {Object.entries(gig.reqStats).map(([k, v]) => {
                    const key = k as StatKey;
                    const met = selectedArtist && selectedArtist.stats[key] >= (v || 0);
                    return (
                      <span
                        key={k}
                        className={`px-2 py-0.5 rounded text-[10px] ${
                          met ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        需{STAT_LABELS[key]} {v}
                      </span>
                    );
                  })}
                </div>

                {gig.auditionDifficulty > 0 && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-300/90">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    需與對手公司試鏡競爭（難度 {gig.auditionDifficulty}）
                  </div>
                )}
              </div>

              <button
                disabled={!canBook}
                onClick={() => {
                  if (selectedArtist) {
                    onBookGig(selectedArtist.id, gig.id);
                  }
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                  canBook
                    ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 hover:brightness-110 cursor-pointer'
                    : 'bg-slate-800/90 text-slate-500 cursor-not-allowed'
                }`}
              >
                {busy ? (
                  `${selectedArtist?.name} 已有進行中通告`
                ) : elig.ok ? (
                  <>
                    <Check className="w-4 h-4" />
                    為 {selectedArtist?.name} 接下此通告
                  </>
                ) : (
                  `未達要求：${elig.reasons[0]}`
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
