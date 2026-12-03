import React, { useState } from 'react';
import { Disc3, Film, Sparkles, Coins, Play, FolderOpen } from 'lucide-react';
import { createInitialArtists } from '../data/artists';
import type { ArtistId } from '../types/game';
import { ArtistPortrait } from './ArtistPortrait';
import { HongKongBackdrop } from './HongKongBackdrop';
import { sound } from '../utils/sound';

interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: (
    companyName: string,
    managerName: string,
    originBonus: 'music' | 'film' | 'capital',
    starterArtistId: ArtistId
  ) => void;
  onLoadSave: () => void;
}

const STARTER_IDS: ArtistId[] = ['joey', 'miriam', 'eason', 'kelly', 'gigi'];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  onStartNew,
  onLoadSave,
}) => {
  const [step, setStep] = useState<'cover' | 'setup'>('cover');
  const [companyName, setCompanyName] = useState('星夢千禧娛樂');
  const [managerName, setManagerName] = useState('陳經理');
  const [originBonus, setOriginBonus] = useState<'music' | 'film' | 'capital'>('music');
  const [starterId, setStarterId] = useState<ArtistId>('joey');

  const initialArtists = createInitialArtists();
  const selectedArtist = initialArtists[starterId];

  if (step === 'cover') {
    return (
      <div className="h-screen w-screen relative flex flex-col justify-between bg-[#06050d] overflow-hidden">
        <div className="absolute inset-0">
          <HongKongBackdrop variant="coliseum" className="w-full h-full opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-[#06050d]/95" />
        </div>

        {/* Top Y2K Stamp */}
        <div className="relative z-10 flex items-center justify-between px-6 md:px-12 pt-6">
          <div className="flex items-center gap-2.5 text-xs tracking-[0.25em] text-amber-300/90 uppercase font-y2k">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            HONG KONG • YEAR 2000
          </div>
          <div className="text-xs text-slate-400">千禧娛樂圈模擬經營・明星志願級體驗</div>
        </div>

        {/* Center Hero */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-medium mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            2000–2002 香江樂壇影壇黃金三年
          </div>

          <h1 className="font-serif-hk text-5xl md:text-7xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-rose-400 drop-shadow-[0_6px_30px_rgba(245,158,11,0.35)]">
            星夢千禧：香江經理人
          </h1>
          <p className="font-y2k text-xs md:text-sm tracking-[0.35em] text-slate-300/80 mt-3 uppercase">
            MILLENNIUM STARDOM • HONG KONG EDITION
          </p>

          <p className="max-w-2xl text-slate-300 text-sm md:text-base mt-5 leading-relaxed">
            重返千禧年最燦爛嘅香港娛樂圈！管理最多 <span className="text-amber-300 font-bold">4 位當紅藝人</span>，
            簽下容祖兒、楊千嬅、陳奕迅、謝霆鋒、鄭秀文、古天樂等傳奇星光，安排特訓與通告、
            硬撼三大對手公司、解鎖專屬故事線，衝擊紅館四面台與年底四大頒獎禮！
          </p>

          {/* Cast Showcase Strip */}
          <div className="flex items-center justify-center gap-3 md:gap-4 mt-8 flex-wrap">
            {(['joey', 'miriam', 'eason', 'nicholas', 'kelly', 'louis', 'gigi', 'sammi'] as ArtistId[]).map(
              (id) => (
                <div
                  key={id}
                  className="group flex flex-col items-center gap-1.5 transition-transform hover:-translate-y-1.5"
                >
                  <ArtistPortrait artistId={id} size="sm" expression="normal" className="ring-2 ring-white/10 group-hover:ring-amber-400/70" />
                  <span className="text-[11px] text-slate-300 group-hover:text-amber-200 font-medium">
                    {initialArtists[id].name}
                  </span>
                </div>
              )
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
            <button
              onClick={() => {
                sound.playConfirm();
                setStep('setup');
              }}
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-rose-500 text-slate-950 font-black text-lg shadow-[0_0_35px_rgba(245,158,11,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              創立經理人公司
            </button>

            {hasSave && (
              <button
                onClick={() => {
                  sound.playConfirm();
                  onLoadSave();
                }}
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl glass-panel border border-amber-400/35 text-amber-200 font-bold text-base hover:bg-amber-500/15 transition-all cursor-pointer"
              >
                <FolderOpen className="w-5 h-5" />
                繼續上次進度
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10 text-center pb-5 text-xs text-slate-500">
          8 位千禧巨星・32 章專屬故事線・香江流行榜與年度頒獎禮實時競爭
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative bg-[#06050d] py-6 px-4 md:px-8 flex items-center justify-center overflow-y-auto">
      <div className="absolute inset-0 opacity-45 pointer-events-none">
        <HongKongBackdrop variant="office" className="w-full h-full" />
      </div>
      <div className="relative z-10 w-full max-w-5xl game-frame rounded-3xl p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div>
            <span className="text-xs font-y2k tracking-widest text-amber-400">NEW AGENCY SETUP</span>
            <h2 className="font-serif-hk text-2xl md:text-3xl font-bold text-white mt-1">
              尖沙咀掛牌開業・挑選你的王牌首簽
            </h2>
          </div>
          <button
            onClick={() => setStep('cover')}
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 cursor-pointer"
          >
            返回封面
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Company Settings */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-1.5">經理人公司名稱</label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                maxLength={14}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white focus:border-amber-400 focus:outline-none"
                placeholder="例如：星夢千禧娛樂"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-1.5">你的經理人稱呼</label>
              <input
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                maxLength={10}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white focus:border-amber-400 focus:outline-none"
                placeholder="例如：陳經理"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-2">公司創辦背景優勢</label>
              <div className="space-y-2.5">
                {[
                  {
                    id: 'music' as const,
                    icon: Disc3,
                    title: '樂壇金牌人脈',
                    desc: '王牌首簽唱功＆才藝 +6，初始公司聲望 140',
                  },
                  {
                    id: 'film' as const,
                    icon: Film,
                    title: '港產影視世家',
                    desc: '王牌首簽演技＆儀態 +6，初始公司聲望 140',
                  },
                  {
                    id: 'capital' as const,
                    icon: Coins,
                    title: '財團雄厚資金',
                    desc: '開局啟動資金高達 HK$2,800,000，極速再簽第2、3位巨星',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = originBonus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        sound.playClick();
                        setOriginBonus(opt.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        active
                          ? 'bg-amber-500/15 border-amber-400 text-white'
                          : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                      <div>
                        <div className="font-bold text-sm">{opt.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Starter Artist Selection */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-2">
                選擇免費創社首簽藝人（其餘巨星可於開局後再陸續簽下，最多同時管理 4 人）
              </label>

              <div className="grid grid-cols-5 gap-2 mb-4">
                {STARTER_IDS.map((id) => {
                  const a = initialArtists[id];
                  const active = starterId === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        sound.playClick();
                        setStarterId(id);
                      }}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                          : 'bg-slate-900/60 border-white/10 hover:border-white/30'
                      }`}
                    >
                      <ArtistPortrait artistId={id} size="sm" expression={active ? 'happy' : 'normal'} />
                      <span className="text-xs font-bold text-white">{a.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Starter Dossier Card */}
              <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 flex flex-col sm:flex-row gap-4">
                <ArtistPortrait artistId={starterId} size="lg" expression="sparkle" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-black text-white">{selectedArtist.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                      {selectedArtist.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{selectedArtist.bio}</p>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">唱功</span>
                      <span className="font-bold text-amber-300">{selectedArtist.stats.vocal}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">演技</span>
                      <span className="font-bold text-sky-300">{selectedArtist.stats.acting}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">儀態</span>
                      <span className="font-bold text-pink-300">{selectedArtist.stats.charm}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">才藝</span>
                      <span className="font-bold text-purple-300">{selectedArtist.stats.talent}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">口才</span>
                      <span className="font-bold text-emerald-300">{selectedArtist.stats.wit}</span>
                    </div>
                    <div className="bg-slate-950/60 rounded-lg px-2.5 py-1.5 flex justify-between">
                      <span className="text-slate-400">舞技</span>
                      <span className="font-bold text-rose-300">{selectedArtist.stats.dance}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                sound.playSuccess();
                onStartNew(
                  companyName.trim() || '星夢千禧娛樂',
                  managerName.trim() || '陳經理',
                  originBonus,
                  starterId
                );
              }}
              className="mt-6 w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-rose-500 text-slate-950 font-black text-lg shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:brightness-110 transition-all cursor-pointer"
            >
              正式開業！踏入 2000 年香港娛樂圈
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
