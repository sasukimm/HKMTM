import React, { useState } from 'react';
import { Calendar, Play, Sparkles, CheckCircle2, Battery, Flame, Briefcase } from 'lucide-react';
import { REST_OPTIONS, TRAINING_COURSES } from '../data/gigsAndTraining';
import type { Artist, ArtistId, ScheduleSlot, WeekExecutionLog } from '../types/game';
import { formatHKD } from '../engine/simulation';
import { ArtistPortrait } from './ArtistPortrait';
import { sound } from '../utils/sound';

interface ScheduleBoardProps {
  artists: Artist[];
  onUpdateSlot: (artistId: ArtistId, slotIndex: 0 | 1 | 2, slot: ScheduleSlot) => void;
  onExecuteWeek: () => void;
  lastWeekLogs: WeekExecutionLog[];
  onOpenArtistDetail: (artistId: ArtistId) => void;
}

const SLOT_NAMES = ['週一至二', '週三至四', '週五至六'];

export const ScheduleBoard: React.FC<ScheduleBoardProps> = ({
  artists,
  onUpdateSlot,
  onExecuteWeek,
  lastWeekLogs,
  onOpenArtistDetail,
}) => {
  const [editing, setEditing] = useState<{ artistId: ArtistId; slotIndex: 0 | 1 | 2 } | null>(null);

  const editingArtist = editing ? artists.find((a) => a.id === editing.artistId) : null;

  const estimatedWeeklyCost = artists.reduce((sum, a) => {
    let cost = a.weeklySalary;
    a.weeklyPlan.forEach((slot) => {
      if (slot.type === 'training') {
        const c = TRAINING_COURSES.find((t) => t.id === slot.targetId);
        if (c) cost += c.cost;
      } else if (slot.type === 'rest') {
        const r = REST_OPTIONS.find((x) => x.id === slot.targetId);
        if (r) cost += r.cost;
      }
    });
    return sum + cost;
  }, 28000);

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="glass-panel neon-border-gold rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-hk text-xl font-black text-white">本週藝人行程排程表</h2>
            <p className="text-xs text-slate-400">
              點擊每個時段指派特訓、通告或休假 ・ 預計本週總開支（含辦公室及薪金）：
              <span className="text-amber-300 font-bold ml-1">{formatHKD(estimatedWeeklyCost)}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            sound.playConfirm();
            onExecuteWeek();
          }}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-rose-500 text-slate-950 font-black text-base shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          執行本週行程（推進一週）
        </button>
      </div>

      {/* 4-Artist Schedule Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {artists.map((artist) => (
          <div
            key={artist.id}
            className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-amber-400/35 transition-all"
          >
            {/* Artist Header */}
            <div className="flex items-center gap-3.5 mb-3.5">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenArtistDetail(artist.id);
                }}
                className="cursor-pointer group relative"
                title="點擊查看藝人詳細檔案"
              >
                <ArtistPortrait
                  artistId={artist.id}
                  size="md"
                  expression={artist.stress >= 70 ? 'stressed' : artist.mood >= 80 ? 'happy' : 'normal'}
                  className="group-hover:ring-2 group-hover:ring-amber-400 transition-all"
                />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-white">{artist.name}</h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-amber-200">
                      人氣 {artist.fame}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenArtistDetail(artist.id);
                    }}
                    className="text-xs text-amber-300 hover:underline cursor-pointer"
                  >
                    檔案＆送禮 →
                  </button>
                </div>

                {/* Stamina / Stress mini bars */}
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="flex items-center gap-1"><Battery className="w-3 h-3 text-emerald-400" />體力</span>
                      <span className={artist.stamina < 25 ? 'text-rose-400 font-bold' : 'text-emerald-300'}>{artist.stamina}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${artist.stamina < 25 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                        style={{ width: `${artist.stamina}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-rose-400" />壓力</span>
                      <span className={artist.stress >= 70 ? 'text-rose-400 font-bold' : 'text-sky-300'}>{artist.stress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${artist.stress >= 70 ? 'bg-rose-500' : 'bg-sky-400'}`}
                        style={{ width: `${artist.stress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Active Gig Pill */}
                {artist.activeGig ? (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-[11px] text-amber-200">
                    <Briefcase className="w-3 h-3 text-amber-400" />
                    進行中：{artist.activeGig.gig.title}（{artist.activeGig.slotsCompleted}/{artist.activeGig.gig.slotsRequired}）
                  </div>
                ) : (
                  <div className="mt-2 text-[11px] text-slate-500">
                    目前無進行中通告（可前往「通告中心」接案）
                  </div>
                )}
              </div>
            </div>

            {/* 3 Weekly Slots */}
            <div className="grid grid-cols-3 gap-2">
              {([0, 1, 2] as const).map((idx) => {
                const slot = artist.weeklyPlan[idx];
                const isGig = slot.type === 'gig';
                const isRest = slot.type === 'rest';
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      sound.playClick();
                      setEditing({ artistId: artist.id, slotIndex: idx });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isGig
                        ? 'bg-amber-500/20 border-amber-400/60 hover:bg-amber-500/30'
                        : isRest
                          ? 'bg-emerald-500/15 border-emerald-400/40 hover:bg-emerald-500/25'
                          : 'bg-indigo-500/15 border-indigo-400/40 hover:bg-indigo-500/25'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-400 mb-1">{SLOT_NAMES[idx]}</div>
                    <div className="text-xs font-bold text-white truncate">{slot.label}</div>
                    <div className="text-[10px] text-slate-300/80 mt-0.5">
                      {isGig ? '🎬 通告拍攝/錄音' : isRest ? '🌴 休養減壓' : '📚 專業特訓'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Last Week Execution Report */}
      {lastWeekLogs.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300 mb-3">
            <CheckCircle2 className="w-4 h-4" />
            上週行程執行戰報
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
            {lastWeekLogs.map((log, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl border text-xs ${
                  log.completedGigTitle
                    ? 'bg-amber-500/15 border-amber-400/45'
                    : 'bg-slate-900/70 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-white mb-1">
                  <span>{log.artistName} ・ {SLOT_NAMES[log.slotIndex]}</span>
                  {log.moneyDelta !== 0 && (
                    <span className={log.moneyDelta > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                      {log.moneyDelta > 0 ? '+' : ''}{formatHKD(log.moneyDelta)}
                    </span>
                  )}
                </div>
                <div className="text-slate-300 leading-snug">{log.outcome}</div>
                {Object.keys(log.statDeltas).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {Object.entries(log.statDeltas).map(([k, v]) => (
                      <span key={k} className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-[10px] font-bold">
                        {k === 'vocal' ? '唱功' : k === 'acting' ? '演技' : k === 'charm' ? '儀態' : k === 'talent' ? '才藝' : k === 'wit' ? '口才' : '舞技'} +{v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Slot Picker Modal */}
      {editing && editingArtist && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl glass-panel neon-border-gold rounded-3xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <h3 className="text-lg font-black text-white">
                  安排行程：{editingArtist.name}（{SLOT_NAMES[editing.slotIndex]}）
                </h3>
                <p className="text-xs text-slate-400">選擇要執行的特訓課程、進行中通告或休假方式</p>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:text-white cursor-pointer"
              >
                關閉
              </button>
            </div>

            {/* Active Gig Option */}
            {editingArtist.activeGig && (
              <div className="mb-4">
                <div className="text-xs font-bold text-amber-300 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 進行中通告（優先推進以賺取片酬及人氣）
                </div>
                <button
                  onClick={() => {
                    sound.playConfirm();
                    onUpdateSlot(editingArtist.id, editing.slotIndex, {
                      type: 'gig',
                      targetId: editingArtist.activeGig!.gig.id,
                      label: editingArtist.activeGig!.gig.title,
                    });
                    setEditing(null);
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400 hover:bg-amber-500/30 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-white text-sm">
                      🎬 {editingArtist.activeGig.gig.title}
                    </span>
                    <span className="text-xs text-amber-200 font-bold">
                      進度 {editingArtist.activeGig.slotsCompleted}/{editingArtist.activeGig.gig.slotsRequired}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    消耗體力 {editingArtist.activeGig.gig.staminaPerSlot}・壓力 +{editingArtist.activeGig.gig.stressPerSlot}・完工酬勞 {formatHKD(editingArtist.activeGig.gig.pay)}
                  </div>
                </button>
              </div>
            )}

            {/* Training Courses */}
            <div className="mb-4">
              <div className="text-xs font-bold text-indigo-300 mb-2">星級培訓課程</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TRAINING_COURSES.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => {
                      sound.playClick();
                      onUpdateSlot(editingArtist.id, editing.slotIndex, {
                        type: 'training',
                        targetId: course.id,
                        label: course.name,
                      });
                      setEditing(null);
                    }}
                    className="text-left p-3 rounded-xl bg-slate-900/80 border border-white/10 hover:border-indigo-400 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-white">{course.icon} {course.name}</span>
                      <span className="text-xs text-amber-300 font-bold">{formatHKD(course.cost)}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{course.description}</p>
                    <div className="text-[10px] text-indigo-300 mt-1.5">
                      體力 -{course.staminaCost} ・ 壓力 +{course.stressDelta}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Rest Options */}
            <div>
              <div className="text-xs font-bold text-emerald-300 mb-2">休養＆減壓旅行</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REST_OPTIONS.map((rest) => (
                  <button
                    key={rest.id}
                    onClick={() => {
                      sound.playClick();
                      onUpdateSlot(editingArtist.id, editing.slotIndex, {
                        type: 'rest',
                        targetId: rest.id,
                        label: rest.name,
                      });
                      setEditing(null);
                    }}
                    className="text-left p-3 rounded-xl bg-emerald-950/35 border border-emerald-400/30 hover:border-emerald-400 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-white">🌴 {rest.name}</span>
                      <span className="text-xs text-emerald-300 font-bold">
                        {rest.cost === 0 ? '免費' : formatHKD(rest.cost)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1">{rest.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
