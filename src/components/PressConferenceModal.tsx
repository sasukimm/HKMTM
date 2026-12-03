import React, { useState } from 'react';
import { Mic2, Newspaper, X } from 'lucide-react';
import type { Artist, ArtistId } from '../types/game';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

export interface PressResult {
  artistId: ArtistId;
  fameGain: number;
  repGain: number;
  witGain: number;
  headline: string;
}

interface PressConferenceModalProps {
  artists: Artist[];
  onComplete: (result: PressResult) => void;
  onClose: () => void;
}

const QUESTIONS = [
  {
    q: '《八卦週刊》記者：「有傳英皇盛世同金牌大風都想重金挖角你，你對現任經理人公司仲有冇信心？」',
    options: [
      { label: '「笑死！我同經理人拍住上好夾，幾多錢都唔會走！」', fame: 22, rep: 18, wit: 2 },
      { label: '「多謝各界賞識，但我今年只專注做好音樂同電影！」', fame: 16, rep: 22, wit: 2 },
      { label: '「不如你問下佢哋出唔出得起紅館十場檔期先啦？」', fame: 28, rep: 12, wit: 3 },
    ],
  },
  {
    q: '電視台娛樂主播：「年底四大頒獎禮競爭激烈，你覺得自己今年有幾成把握攞金獎？」',
    options: [
      { label: '「獎項隨緣，最緊要對得住買碟支持我嘅全港歌迷！」', fame: 20, rep: 20, wit: 2 },
      { label: '「我今年狀態120分，目標當然係直指最高榮譽！」', fame: 28, rep: 14, wit: 2 },
    ],
  },
];

export const PressConferenceModal: React.FC<PressConferenceModalProps> = ({
  artists,
  onComplete,
  onClose,
}) => {
  const [artistId, setArtistId] = useState<ArtistId>(artists[0]?.id || 'joey');
  const [qIdx, setQIdx] = useState(0);
  const [totals, setTotals] = useState({ fame: 0, rep: 0, wit: 0 });
  const [finished, setFinished] = useState(false);

  const artist = artists.find((a) => a.id === artistId) || artists[0];
  const currentQ = QUESTIONS[qIdx];

  const handleAnswer = (opt: { fame: number; rep: number; wit: number }) => {
    sound.playConfirm();
    const witMult = artist.stats.wit >= 70 ? 1.25 : 1;
    const next = {
      fame: totals.fame + Math.round(opt.fame * witMult),
      rep: totals.rep + Math.round(opt.rep * witMult),
      wit: totals.wit + opt.wit,
    };
    setTotals(next);
    if (qIdx + 1 < QUESTIONS.length) {
      setQIdx(qIdx + 1);
    } else {
      sound.playSuccess();
      setFinished(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl game-frame rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-3">
          <div className="flex items-center gap-2">
            <Mic2 className="w-5 h-5 text-cyan-300" />
            <h2 className="font-serif-hk text-xl font-black text-white">尖沙咀全港記者招待會（消耗 1 AP）</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!finished ? (
          <>
            {qIdx === 0 && (
              <div className="flex flex-wrap gap-2">
                {artists.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setArtistId(a.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      a.id === artistId ? 'bg-cyan-500/25 border-cyan-400 text-white' : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    <ArtistPortrait artistId={a.id} size="sm" className="w-6 h-6 rounded-md" />
                    {a.name}（口才 {a.stats.wit}）
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-950/80 border border-white/10">
              <ArtistPortrait artistId={artist.id} size="md" expression="normal" />
              <div>
                <div className="text-[11px] text-cyan-300 font-bold mb-1">
                  第 {qIdx + 1} / {QUESTIONS.length} 條傳媒提問：
                </div>
                <p className="text-sm text-white font-medium leading-relaxed">{currentQ.q}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className="w-full text-left p-3.5 rounded-xl bg-slate-900/90 hover:bg-amber-500/20 border border-white/15 hover:border-amber-400 text-sm font-bold text-white transition-all cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center space-y-4 py-2 animate-pop-bounce">
            <Newspaper className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="font-serif-hk text-2xl font-black text-white">記者會大獲全勝！聽日全港報紙頭版！</h3>
            <p className="text-xs text-amber-200">
              {artist.name}對答如流、金句頻出，獲得全場記者一致鼓掌！
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs max-w-md mx-auto">
              <div className="p-3 rounded-xl bg-slate-900 border border-pink-400/40">
                <div className="text-slate-400">藝人人氣</div>
                <div className="font-y2k font-black text-pink-300 mt-1">+{totals.fame}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-amber-400/40">
                <div className="text-slate-400">公司聲望</div>
                <div className="font-y2k font-black text-amber-300 mt-1">+{totals.rep}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-emerald-400/40">
                <div className="text-slate-400">口才提升</div>
                <div className="font-y2k font-black text-emerald-300 mt-1">+{totals.wit}</div>
              </div>
            </div>
            <button
              onClick={() =>
                onComplete({
                  artistId: artist.id,
                  fameGain: totals.fame,
                  repGain: totals.rep,
                  witGain: totals.wit,
                  headline: `金句爆燈！${artist.name}記者會大方回應全港傳媒，力撐公司衝擊年底頒獎禮！`,
                })
              }
              className="game-btn-gold px-8 py-3 rounded-2xl text-slate-950 font-black text-sm cursor-pointer"
            >
              登上娛樂頭條並返回！
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
