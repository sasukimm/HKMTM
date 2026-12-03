import React from 'react';
import { Award, Crown, Sparkles, Trophy } from 'lucide-react';
import type { AwardCeremonyResult } from '../types/game';
import { formatHKD } from '../engine/simulation';
import { HongKongBackdrop } from './HongKongBackdrop';
import { sound } from '../utils/sound';

interface AwardsModalProps {
  result: AwardCeremonyResult;
  isGrandFinale?: boolean;
  companyName: string;
  onClose: () => void;
}

export const AwardsModal: React.FC<AwardsModalProps> = ({
  result,
  isGrandFinale = false,
  companyName,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl overflow-hidden border border-amber-400/50 bg-[#0c0a18] shadow-[0_0_80px_rgba(245,158,11,0.3)] my-auto">
        <div className="relative h-44 overflow-hidden flex flex-col items-center justify-center text-center px-6">
          <HongKongBackdrop variant="coliseum" className="absolute inset-0 w-full h-full opacity-80" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-bold mb-2">
              <Crown className="w-3.5 h-3.5" />
              {result.year} 年度香江娛樂圈最高盛事
            </div>
            <h2 className="font-serif-hk text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-rose-300">
              {result.year} 香港樂壇影壇年度頒獎典禮
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.winners.map((w, i) => (
              <div
                key={i}
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  w.isPlayer
                    ? 'bg-gradient-to-br from-amber-500/20 to-rose-500/15 border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-900/80 border-white/10'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    w.isPlayer ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-amber-300/90 font-bold">{w.awardName}</div>
                  <div className="text-lg font-black text-white mt-0.5 flex items-center gap-2 flex-wrap">
                    {w.winnerName}
                    {w.workTitle && <span className="text-xs font-medium text-rose-300">{w.workTitle}</span>}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {w.agencyName} {w.isPlayer && <span className="text-amber-300 font-bold">★ 本公司榮譽</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-amber-400/30 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-400" />
              <div>
                <div className="text-sm font-bold text-white">
                  「{companyName}」今年橫掃 <span className="text-amber-300 text-lg">{result.playerAwardsCount}</span> 項年度大獎！
                </div>
                <div className="text-xs text-slate-400">
                  頒獎禮贊助獎金：{formatHKD(result.bonusMoney)} ・ 公司聲望 +{result.bonusReputation}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                sound.playConfirm();
                onClose();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 font-black text-sm hover:brightness-110 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {isGrandFinale ? '查看三年千禧總結算' : '邁向新一年征途！'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
