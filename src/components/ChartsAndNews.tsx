import React from 'react';
import { Disc3, Film, Newspaper, TrendingUp, Building2 } from 'lucide-react';
import type { GameState } from '../types/game';

interface ChartsAndNewsProps {
  state: GameState;
}

export const ChartsAndNews: React.FC<ChartsAndNewsProps> = ({ state }) => {
  const allAgencies = [
    {
      name: state.companyName,
      boss: state.managerName,
      reputation: state.reputation,
      color: '#f59e0b',
      isPlayer: true,
    },
    ...state.rivals.map((r) => ({
      name: r.name,
      boss: r.boss,
      reputation: r.reputation,
      color: r.color,
      isPlayer: false,
    })),
  ].sort((a, b) => b.reputation - a.reputation);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Music Top 10 Chart */}
      <div className="lg:col-span-6 glass-panel neon-border-gold rounded-3xl p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <Disc3 className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '9s' }} />
            <h3 className="font-serif-hk text-lg font-black text-white">四台聯頒・香港流行榜 Top 10</h3>
          </div>
          <span className="text-[11px] text-amber-300 font-bold">每週實時更新</span>
        </div>

        <div className="space-y-2">
          {state.musicChart.map((entry) => (
            <div
              key={`${entry.rank}-${entry.title}`}
              className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 ${
                entry.isPlayer
                  ? 'bg-amber-500/20 border-amber-400/60'
                  : 'bg-slate-900/70 border-white/5'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-y2k font-black text-sm shrink-0 ${
                    entry.rank === 1
                      ? 'bg-amber-400 text-slate-950'
                      : entry.rank <= 3
                        ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40'
                        : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {entry.rank}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">
                    《{entry.title}》
                    {entry.isPlayer && <span className="ml-1.5 text-[10px] text-amber-300">★ 本公司</span>}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {entry.artistName} ・ {entry.agencyName} ・ 上榜 {entry.weeksOnChart} 週
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-y2k font-bold text-amber-300">{entry.score} pt</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Film Chart + Agency Power + Entertainment Magazine */}
      <div className="lg:col-span-6 space-y-5">
        {/* Agency Power Rankings */}
        <div className="glass-panel rounded-3xl p-5 border border-white/10">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
            <Building2 className="w-5 h-5 text-sky-400" />
            <h3 className="font-serif-hk text-lg font-black text-white">香江四大經理人公司勢力榜</h3>
          </div>
          <div className="space-y-2.5">
            {allAgencies.map((ag, idx) => (
              <div key={ag.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${ag.isPlayer ? 'text-amber-300' : 'text-slate-200'}`}>
                    #{idx + 1} {ag.name}（{ag.boss}）{ag.isPlayer && '★'}
                  </span>
                  <span className="font-y2k text-slate-300">聲望 {ag.reputation}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (ag.reputation / 1000) * 100)}%`,
                      backgroundColor: ag.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Film Box Office */}
        <div className="glass-panel rounded-3xl p-5 border border-white/10">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
            <Film className="w-5 h-5 text-rose-400" />
            <h3 className="font-serif-hk text-lg font-black text-white">香港電影票房榜</h3>
          </div>
          <div className="space-y-2">
            {state.filmChart.map((f) => (
              <div
                key={`${f.rank}-${f.title}`}
                className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs ${
                  f.isPlayer ? 'bg-rose-500/20 border-rose-400/50' : 'bg-slate-900/60 border-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-y2k font-bold text-rose-300">#{f.rank}</span>
                  <span className="font-bold text-white">《{f.title}》</span>
                  <span className="text-slate-400">{f.artistName}</span>
                </div>
                <span className="font-bold text-amber-300 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {(f.score / 100).toFixed(1)} 千萬
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Entertainment Magazine */}
        <div className="glass-panel rounded-3xl p-5 border border-white/10">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
            <Newspaper className="w-5 h-5 text-pink-400" />
            <h3 className="font-serif-hk text-lg font-black text-white">《千禧娛樂週刊》最新頭條</h3>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {state.news.slice(0, 12).map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-xl border ${
                  n.isPlayerRelated
                    ? 'bg-amber-500/10 border-amber-400/35'
                    : 'bg-slate-900/60 border-white/5'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[10px] font-bold">
                    {n.tag}
                  </span>
                  <span className="text-[10px] text-slate-500">第 {n.week} 週</span>
                </div>
                <div className="font-bold text-sm text-white">{n.headline}</div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
