import React, { useEffect, useState } from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import type { PendingEvent, StoryChoice } from '../types/game';
import { ArtistPortrait } from './ArtistPortrait';
import { HongKongBackdrop } from './HongKongBackdrop';
import { sound } from '../utils/sound';

interface StoryModalProps {
  event: PendingEvent;
  onResolve: (choice: StoryChoice) => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({ event, onResolve }) => {
  const isStory = event.type === 'story' && event.chapter;
  const title = isStory ? event.chapter!.title : event.title || '娛樂圈突發事件';
  const subtitle = isStory ? event.chapter!.subtitle : '突發事件';
  const backdrop = isStory ? event.chapter!.backdrop : event.backdrop || 'office';
  const lines = isStory ? event.chapter!.lines : event.lines || [];
  const choices = isStory ? event.chapter!.choices : event.choices || [];

  const [lineIdx, setLineIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<StoryChoice | null>(null);
  const [typedLen, setTypedLen] = useState(0);

  const currentLine = lines[Math.min(lineIdx, lines.length - 1)];
  const fullText = currentLine?.text || '';
  const isTypingDone = typedLen >= fullText.length;

  useEffect(() => {
    setTypedLen(0);
  }, [lineIdx, event]);

  useEffect(() => {
    if (pickedChoice || isTypingDone) return;
    const t = window.setTimeout(() => {
      setTypedLen((n) => {
        const next = n + 1;
        if (next % 4 === 0) sound.playTypeBlip();
        return next;
      });
    }, 24);
    return () => window.clearTimeout(t);
  }, [typedLen, fullText, pickedChoice, isTypingDone]);

  const showChoices = lineIdx >= lines.length - 1 && isTypingDone && !pickedChoice;
  const activeExpression = pickedChoice?.expression || currentLine?.expression || 'normal';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden border border-amber-400/40 bg-[#0b0a16] shadow-[0_0_60px_rgba(0,0,0,0.9)]">
        {/* Scene Stage */}
        <div className="relative h-64 md:h-72 overflow-hidden">
          <HongKongBackdrop variant={backdrop} className="w-full h-full" />

          {/* Header Badge */}
          <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 border border-amber-400/40 text-amber-300 text-xs font-bold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              {subtitle}
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold backdrop-blur-md border border-white/10">
              {title}
            </div>
          </div>

          {/* Character Standing Portrait */}
          {event.artistId && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 transition-all duration-300">
              <ArtistPortrait
                artistId={event.artistId}
                expression={activeExpression}
                size="vn"
                className="shadow-[0_10px_40px_rgba(0,0,0,0.8)] border-2 border-amber-300/40"
              />
            </div>
          )}
        </div>

        {/* Visual Novel Dialogue Box */}
        <div className="p-6 md:p-7 bg-gradient-to-b from-[#121024] to-[#0b0a16] border-t border-amber-400/25">
          {!pickedChoice ? (
            <>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-sm font-black">
                  {currentLine?.speaker || '旁白'}
                </span>
                <span className="text-xs text-slate-500">
                  {lineIdx + 1} / {lines.length}
                </span>
              </div>

              <p
                onClick={() => !isTypingDone && setTypedLen(fullText.length)}
                className="text-base md:text-lg text-slate-100 leading-relaxed min-h-[4.5rem] cursor-pointer"
              >
                {fullText.slice(0, typedLen)}
                {!isTypingDone && <span className="inline-block w-2 h-5 bg-amber-300 ml-1 animate-pulse align-middle" />}
              </p>

              {!showChoices ? (
                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => {
                      sound.playClick();
                      if (!isTypingDone) {
                        setTypedLen(fullText.length);
                      } else {
                        setLineIdx((i) => i + 1);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-sm hover:bg-amber-300 transition-colors cursor-pointer"
                  >
                    {isTypingDone ? '繼續對話' : '顯示全文'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-2.5">
                  <div className="text-xs font-bold text-amber-300/90 uppercase tracking-wider">
                    經理人抉擇：
                  </div>
                  {choices.map((ch, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        sound.playConfirm();
                        setPickedChoice(ch);
                      }}
                      className="w-full text-left p-4 rounded-2xl bg-slate-900/90 hover:bg-amber-500/15 border border-white/15 hover:border-amber-400 transition-all group cursor-pointer"
                    >
                      <div className="font-bold text-sm md:text-base text-white group-hover:text-amber-200">
                        {ch.label}
                      </div>
                      {ch.subtext && (
                        <div className="text-xs text-amber-300/80 mt-1">{ch.subtext}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                劇情結果
              </div>
              <p className="text-base md:text-lg text-slate-100 leading-relaxed">
                {pickedChoice.outcomeText}
              </p>
              {pickedChoice.subtext && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 font-medium">
                  效果結算：{pickedChoice.subtext}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    sound.playSuccess();
                    onResolve(pickedChoice);
                  }}
                  className="px-7 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 font-black text-sm hover:brightness-110 transition-all cursor-pointer"
                >
                  確認並返回公司
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
