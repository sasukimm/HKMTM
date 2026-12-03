import { useEffect, useState } from 'react';
import {
  Calendar,
  Briefcase,
  MapPin,
  BarChart3,
  Coins,
  Star,
  Users,
  Save,
  Volume2,
  VolumeX,
  Music,
  Trophy,
  RotateCcw,
  Play,
  X,
  UserPlus,
  Heart,
  Battery,
  Disc3,
  Mic2,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { GIFTS, GIG_TEMPLATES } from './data/gigsAndTraining';
import {
  advanceWeek,
  applyEventChoice,
  attemptBookGig,
  clamp,
  createNewGame,
  formatHKD,
  getPlayerArtists,
  MAX_ROSTER,
  TOTAL_WEEKS,
  weekToDate,
} from './engine/simulation';
import type { Artist, ArtistId, GameState, ScheduleSlot, StoryChoice } from './types/game';
import { TitleScreen } from './components/TitleScreen';
import { ScheduleBoard } from './components/ScheduleBoard';
import { GigCenter } from './components/GigCenter';
import { IllustratedCityMap } from './components/IllustratedCityMap';
import { ChartsAndNews } from './components/ChartsAndNews';
import { StoryModal } from './components/StoryModal';
import { AwardsModal } from './components/AwardsModal';
import { ArtistDetailModal } from './components/ArtistDetailModal';
import { HongKongBackdrop } from './components/HongKongBackdrop';
import { ArtistPortrait } from './components/ArtistPortrait';
import { WeekPlaybackStage } from './components/WeekPlaybackStage';
import { AlbumStudioModal, type CustomAlbumResult } from './components/AlbumStudioModal';
import { ConcertMiniGame, type ConcertMiniGameReward } from './components/ConcertMiniGame';
import { PressConferenceModal, type PressResult } from './components/PressConferenceModal';
import { BGM_TRACKS, sound, type BgmTrackId } from './utils/sound';

const SAVE_KEY = 'millennium_stardom_hk_save_v1';

type OverlayModal = 'none' | 'schedule' | 'gigs' | 'charts' | 'album' | 'concert' | 'press';
type StageScene = 'office' | 'map';

const OFFICE_QUOTES: Record<ArtistId, string[]> = {
  joey: ['經理人！今日練歌狀態超好，幾時衝擊紅館呀？', '只要有通告我都頂得順，唔會令公司失望！'],
  miriam: ['哈哈！經理人飲唔飲凍檸茶呀？今個星期有冇好劇本？', '我心口有個勇字，今年一定要攞女歌手金獎！'],
  eason: ['喂～不如今晚去中環錄音室jam新歌啦，我又有靈感喇！', '唱K歌之王唔夠喉，我想做一張留名青史嘅大碟！'],
  nicholas: ['出面班狗仔隊唔使理佢哋，我用結他同實力說話。', '幫我接多啲硬派通告，千禧年搖滾靠我哋！'],
  kelly: ['新舞步練好晒啦！今個星期有冇時尚廣告或者快歌派台？', '保持最佳狀態，隨時可以上台跳爆全場！'],
  louis: ['今期有冇好電影劇本？我想為港產片出多一分力。', '放心，通告安排好我就準時開工。'],
  gigi: ['我昨晚寫咗段新旋律，陣間彈俾你聽下好唔好？', '唱歌同拍戲我都好想兼顧到最好！'],
  sammi: ['今次造型一定要夠百變、夠驚豔，120分先收貨！', '經理人，我哋一齊稱霸今年票房同紅館啦！'],
};

export function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [scene, setScene] = useState<StageScene>('office');
  const [overlay, setOverlay] = useState<OverlayModal>('none');
  const [detailArtistId, setDetailArtistId] = useState<ArtistId | null>(null);
  const [selectedOfficeArtist, setSelectedOfficeArtist] = useState<ArtistId | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [playbackWeek, setPlaybackWeek] = useState<number | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'good' | 'warn' } | null>(null);
  const [bgmOn, setBgmOn] = useState(true); // Default ON!
  const [trackId, setTrackId] = useState<BgmTrackId>('harbour');
  const [sfxOn, setSfxOn] = useState(true);

  // Auto-start default BGM on first user gesture (browser audio policy compliant)
  useEffect(() => {
    const startAudio = () => {
      sound.unlockAndStartDefaultBgm();
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('pointerdown', startAudio);
    window.addEventListener('keydown', startAudio);
    return () => {
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) setHasSave(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = (text: string, tone: 'info' | 'good' | 'warn' = 'info') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  };

  const persistState = (next: GameState) => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
      setHasSave(true);
    } catch {
      // ignore storage errors
    }
  };

  const handleStartNew = (
    companyName: string,
    managerName: string,
    originBonus: 'music' | 'film' | 'capital',
    starterArtistId: ArtistId
  ) => {
    const fresh = createNewGame(companyName, managerName, originBonus, starterArtistId);
    setState(fresh);
    persistState(fresh);
    setScene('office');
    setOverlay('none');
    setSelectedOfficeArtist(starterArtistId);
    showToast(`「${companyName}」正式掛牌開業！點擊藝人互動，或由下方選單排程同去香江大地圖！`, 'good');
  };

  const handleLoadSave = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GameState;
        setState(parsed);
        setScene('office');
        setOverlay('none');
        showToast('已讀取進度，歡迎返回尖沙咀辦公室！', 'good');
      }
    } catch {
      showToast('讀取存檔失敗，請重新開局。', 'warn');
    }
  };

  const handleManualSave = () => {
    if (!state) return;
    persistState(state);
    sound.playConfirm();
    showToast('遊戲進度已儲存！', 'good');
  };

  if (!state) {
    return <TitleScreen hasSave={hasSave} onStartNew={handleStartNew} onLoadSave={handleLoadSave} />;
  }

  const playerArtists: Artist[] = getPlayerArtists(state);
  const dateInfo = weekToDate(state.week);

  const handleUpdateSlot = (artistId: ArtistId, slotIndex: 0 | 1 | 2, slot: ScheduleSlot) => {
    setState((prev) => {
      if (!prev) return prev;
      const target = prev.artists[artistId];
      const nextPlan = [...target.weeklyPlan] as [ScheduleSlot, ScheduleSlot, ScheduleSlot];
      nextPlan[slotIndex] = slot;
      return {
        ...prev,
        artists: {
          ...prev.artists,
          [artistId]: { ...target, weeklyPlan: nextPlan },
        },
      };
    });
  };

  const handleExecuteWeek = () => {
    const executedWeekNumber = state.week;
    const next = advanceWeek(state);
    setState(next);
    persistState(next);
    setOverlay('none');
    setScene('office');
    setPlaybackWeek(executedWeekNumber);
  };

  const handleFinishPlayback = () => {
    setPlaybackWeek(null);
    if (state.pendingAwards) {
      sound.playAwardFanfare();
    } else if (state.pendingEvent) {
      sound.playSuccess();
    }
  };

  const handleBookGig = (artistId: ArtistId, gigId: string) => {
    const res = attemptBookGig(state, artistId, gigId);
    setState(res.newState);
    if (res.success) {
      sound.playSuccess();
      showToast(res.message, 'good');
    } else {
      sound.playWarning();
      showToast(res.message, 'warn');
    }
  };

  const handleSignArtist = (artistId: ArtistId) => {
    const artist = state.artists[artistId];
    if (!artist || artist.agency !== 'free') return;
    if (playerArtists.length >= MAX_ROSTER) {
      showToast('公司最多同時管理 4 名藝人！', 'warn');
      return;
    }
    if (state.money < artist.signingFee) {
      showToast('公司現金不足以支付簽約金！', 'warn');
      return;
    }

    const next: GameState = {
      ...state,
      money: state.money - artist.signingFee,
      reputation: clamp(state.reputation + 20, 0, 1000),
      artists: {
        ...state.artists,
        [artistId]: {
          ...artist,
          agency: 'player',
          contractWeeksLeft: 52,
          loyalty: Math.max(artist.loyalty, 72),
        },
      },
      news: [
        {
          id: `news_sign_${state.week}_${artistId}`,
          week: state.week,
          year: dateInfo.year,
          headline: `震撼簽約！「${state.companyName}」重金羅致${artist.name}加盟！`,
          body: `${artist.name}正式簽約加盟${state.companyName}，全港傳媒高度關注公司來年部署！`,
          tag: '頭條' as const,
          isPlayerRelated: true,
        },
        ...state.news,
      ].slice(0, 40),
    };
    setState(next);
    persistState(next);
    showToast(`恭喜！成功簽下千禧巨星「${artist.name}」加盟公司！`, 'good');
  };

  const handleBuyGift = (giftId: string) => {
    const gift = GIFTS.find((g) => g.id === giftId);
    if (!gift || state.money < gift.price) return;
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        money: prev.money - gift.price,
        inventoryGifts: {
          ...prev.inventoryGifts,
          [giftId]: (prev.inventoryGifts[giftId] || 0) + 1,
        },
      };
    });
    showToast(`已購入「${gift.name}」，可於藝人檔案贈送！`, 'good');
  };

  const handleGiveGift = (artistId: ArtistId, giftId: string) => {
    const gift = GIFTS.find((g) => g.id === giftId);
    const count = state.inventoryGifts[giftId] || 0;
    if (!gift || count <= 0) return;

    const artist = state.artists[artistId];
    const mult = artist.favoriteGiftId === giftId ? 1.5 : 1;
    const loyGain = Math.round(gift.loyaltyBonus * mult);
    const strRel = Math.round(gift.stressRelief * mult);
    const moodGain = Math.round(gift.moodBonus * mult);

    setState((prev) => {
      if (!prev) return prev;
      const a = prev.artists[artistId];
      return {
        ...prev,
        inventoryGifts: { ...prev.inventoryGifts, [giftId]: count - 1 },
        artists: {
          ...prev.artists,
          [artistId]: {
            ...a,
            loyalty: clamp(a.loyalty + loyGain, 0, 100),
            stress: clamp(a.stress - strRel, 0, 100),
            mood: clamp(a.mood + moodGain, 0, 100),
          },
        },
      };
    });
    showToast(
      artist.favoriteGiftId === giftId
        ? `${artist.name}驚喜大叫：「你點知我最鍾意呢份禮物架！」忠誠 +${loyGain}、壓力 -${strRel}！`
        : `${artist.name}開心收下「${gift.name}」！忠誠 +${loyGain}、壓力 -${strRel}`,
      'good'
    );
  };

  const handleRenewContract = (artistId: ArtistId) => {
    const artist = state.artists[artistId];
    const cost = Math.round(artist.signingFee * 0.55);
    if (state.money < cost) return;
    setState((prev) => {
      if (!prev) return prev;
      const a = prev.artists[artistId];
      return {
        ...prev,
        money: prev.money - cost,
        artists: {
          ...prev.artists,
          [artistId]: {
            ...a,
            contractWeeksLeft: a.contractWeeksLeft + 52,
            loyalty: clamp(a.loyalty + 15, 0, 100),
          },
        },
      };
    });
    showToast(`已成功為 ${artist.name} 續約一年（+52週）！`, 'good');
  };

  const handleCityAction = (action: 'tvb' | 'studio' | 'coliseum' | 'mongkok_hype' | 'mongkok_pr') => {
    if (state.actionPoints < 1) {
      showToast('本週行動點已用完，請按「開始本週行程」進入下一週！', 'warn');
      return;
    }

    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, actionPoints: prev.actionPoints - 1, artists: { ...prev.artists } };

      if (action === 'tvb') {
        const tvTemplates = GIG_TEMPLATES.filter((g) => g.category === 'film' || g.category === 'variety');
        const pick = tvTemplates[Math.floor(Math.random() * tvTemplates.length)];
        next.availableGigs = [
          { ...pick, id: `tvb_${prev.week}_${Date.now()}`, expiresWeek: prev.week + 5 },
          ...prev.availableGigs,
        ];
        next.reputation = clamp(prev.reputation + 15, 0, 1000);
        showToast(`電視城監製賞面！通告中心新增「${pick.title}」，公司聲望 +15！`, 'good');
      } else if (action === 'studio') {
        const musicTemplates = GIG_TEMPLATES.filter((g) => g.category === 'music');
        const pick = musicTemplates[musicTemplates.length - 1];
        next.availableGigs = [
          { ...pick, id: `studio_${prev.week}_${Date.now()}`, expiresWeek: prev.week + 5 },
          ...prev.availableGigs,
        ];
        for (const a of getPlayerArtists(prev)) {
          next.artists[a.id] = {
            ...a,
            stats: { ...a.stats, talent: clamp(a.stats.talent + 2, 1, 100) },
          };
        }
        showToast(`與金牌監製一拍即合！新增「${pick.title}」，全員才藝 +2！`, 'good');
      } else if (action === 'coliseum') {
        const coliseumTemplate = GIG_TEMPLATES.find((g) => g.category === 'concert')!;
        next.availableGigs = [
          { ...coliseumTemplate, id: `coliseum_${prev.week}_${Date.now()}`, expiresWeek: prev.week + 8 },
          ...prev.availableGigs,
        ];
        showToast('康文署正式批出紅館四面台檔期！請前往「通告中心」指派王牌巨星開騷！', 'good');
      } else if (action === 'mongkok_hype') {
        if (prev.money < 120000) return prev;
        next.money = prev.money - 120000;
        next.reputation = clamp(prev.reputation + 22, 0, 1000);
        for (const a of getPlayerArtists(prev)) {
          next.artists[a.id] = { ...a, fame: clamp(a.fame + 25, 0, 1000) };
        }
        showToast('全港雜誌封面大造勢！全體藝人人氣 +25、公司聲望 +22！', 'good');
      } else if (action === 'mongkok_pr') {
        if (prev.money < 90000) return prev;
        next.money = prev.money - 90000;
        for (const a of getPlayerArtists(prev)) {
          next.artists[a.id] = {
            ...a,
            stress: clamp(a.stress - 18, 0, 100),
            mood: clamp(a.mood + 15, 0, 100),
            loyalty: clamp(a.loyalty + 5, 0, 100),
          };
        }
        showToast('公關團隊全力護航！全體藝人壓力大減、心情與忠誠全面上升！', 'good');
      }

      return next;
    });
  };

  const handleResolveEvent = (choice: StoryChoice) => {
    const next = applyEventChoice(state, choice);
    setState(next);
    persistState(next);
  };

  const handleCloseAwards = () => {
    setState((prev) => (prev ? { ...prev, pendingAwards: null } : prev));
  };

  const handleReleaseCustomAlbum = (res: CustomAlbumResult) => {
    setState((prev) => {
      if (!prev) return prev;
      const a = prev.artists[res.artistId];
      const netMoney = prev.money - res.cost + res.revenue;
      const nextMusicChart = [
        ...prev.musicChart,
        {
          rank: 99,
          prevRank: null,
          title: res.songTitle,
          artistName: a.name,
          artistId: a.id,
          agencyName: prev.companyName,
          isPlayer: true,
          score: res.chartScore,
          weeksOnChart: 1,
          category: 'music' as const,
        },
      ]
        .sort((x, y) => y.score - x.score)
        .slice(0, 10)
        .map((c, idx) => ({ ...c, rank: idx + 1 }));

      const next: GameState = {
        ...prev,
        money: netMoney,
        totalRevenue: prev.totalRevenue + res.revenue,
        totalAlbumsReleased: prev.totalAlbumsReleased + 1,
        reputation: clamp(prev.reputation + res.repGain, 0, 1000),
        musicChart: nextMusicChart,
        artists: {
          ...prev.artists,
          [res.artistId]: {
            ...a,
            fame: clamp(a.fame + res.fameGain, 0, 1000),
            worksCount: { ...a.worksCount, music: a.worksCount.music + 1 },
            unlockedSignatures: a.unlockedSignatures.includes(res.songTitle)
              ? a.unlockedSignatures
              : [...a.unlockedSignatures, res.songTitle],
          },
        },
        news: [
          {
            id: `news_custom_album_${prev.week}_${Date.now()}`,
            week: prev.week,
            year: dateInfo.year,
            headline: `${res.certification}！${a.name}全新自製金曲《${res.songTitle}》強勢空降流行榜！`,
            body: `${prev.companyName}重金打造${res.genreName}力作《${res.songTitle}》，首週橫掃全港唱片行，公司狂賺 ${formatHKD(res.revenue)}！`,
            tag: '樂壇' as const,
            isPlayerRelated: true,
          },
          ...prev.news,
        ].slice(0, 40),
      };
      persistState(next);
      return next;
    });
    setOverlay('none');
    showToast(`💿 《${res.songTitle}》榮獲${res.certification}並打入香港流行榜！`, 'good');
  };

  const handleCompleteConcertMiniGame = (reward: ConcertMiniGameReward) => {
    setState((prev) => {
      if (!prev) return prev;
      const a = prev.artists[reward.artistId];
      const next: GameState = {
        ...prev,
        actionPoints: Math.max(0, prev.actionPoints - 1),
        money: prev.money + reward.moneyEarned,
        totalRevenue: prev.totalRevenue + reward.moneyEarned,
        totalConcertsHeld: prev.totalConcertsHeld + 1,
        reputation: clamp(prev.reputation + Math.round(reward.fameGain * 0.6), 0, 1000),
        artists: {
          ...prev.artists,
          [reward.artistId]: {
            ...a,
            fame: clamp(a.fame + reward.fameGain, 0, 1000),
            stamina: clamp(a.stamina - 18, 0, 100),
            mood: clamp(a.mood + 16, 0, 100),
            stats: {
              ...a.stats,
              vocal: clamp(a.stats.vocal + reward.statGain, 1, 100),
              dance: clamp(a.stats.dance + reward.statGain, 1, 100),
            },
          },
        },
      };
      persistState(next);
      return next;
    });
    setOverlay('none');
    setTrackId('harbour');
    showToast(`🎤 Live 舞台評級 ${reward.rank}！賺取 ${formatHKD(reward.moneyEarned)}、人氣 +${reward.fameGain}！`, 'good');
  };

  const handleCompletePress = (res: PressResult) => {
    setState((prev) => {
      if (!prev) return prev;
      const a = prev.artists[res.artistId];
      const next: GameState = {
        ...prev,
        actionPoints: Math.max(0, prev.actionPoints - 1),
        reputation: clamp(prev.reputation + res.repGain, 0, 1000),
        artists: {
          ...prev.artists,
          [res.artistId]: {
            ...a,
            fame: clamp(a.fame + res.fameGain, 0, 1000),
            stats: { ...a.stats, wit: clamp(a.stats.wit + res.witGain, 1, 100) },
          },
        },
        news: [
          {
            id: `news_press_${prev.week}_${Date.now()}`,
            week: prev.week,
            year: dateInfo.year,
            headline: res.headline,
            body: `${a.name}於尖沙咀記者會表現亮眼，獲得全場傳媒激讚，人氣與公司聲望同步大升！`,
            tag: '頭條' as const,
            isPlayerRelated: true,
          },
          ...prev.news,
        ].slice(0, 40),
      };
      persistState(next);
      return next;
    });
    setOverlay('none');
    showToast(`📺 記者會圓滿成功！人氣 +${res.fameGain}、聲望 +${res.repGain}！`, 'good');
  };

  const totalAwardsWon = state.completedAwards.reduce((s, a) => s + a.playerAwardsCount, 0);
  const endingGrade =
    state.reputation >= 800 && totalAwardsWon >= 6
      ? { rank: 'S+', title: '香江千禧娛樂傳奇教父', desc: '你一手締造了香港2000年代最輝煌的星光帝國，四大頒獎禮與紅館歷史永遠刻著你的名字！' }
      : state.reputation >= 550 && totalAwardsWon >= 3
        ? { rank: 'A', title: '金牌星探・維港星夢巨擘', desc: '你的經理人公司成功與三大巨頭分庭抗禮，培育出多位家喻戶曉的天王天后！' }
        : { rank: 'B', title: '香江實力派經理人', desc: '在競爭慘烈的千禧娛樂圈站穩陣腳，留下不少經典作品與動人回憶。' };

  const emptySlots = Math.max(0, MAX_ROSTER - playerArtists.length);

  return (
    <div className="h-[100dvh] w-screen overflow-hidden relative bg-[#06050d] flex flex-col select-none">
      {/* FULL-BLEED LIVE GAME STAGE */}
      {scene === 'office' ? (
        <div className="absolute inset-0">
          <HongKongBackdrop variant="office" className="w-full h-full" />
        </div>
      ) : (
        <div className="absolute inset-0 z-10 pb-20">
          <IllustratedCityMap
            state={state}
            playerRosterCount={playerArtists.length}
            onSignArtist={handleSignArtist}
            onBuyGift={handleBuyGift}
            onCityAction={handleCityAction}
            onReturnOffice={() => setScene('office')}
          />
        </div>
      )}

      {/* TOP GAME HUD (Only shown in Office Scene; Map has its own HUD) */}
      {scene === 'office' && (
        <div className="relative z-20 px-3 sm:px-6 pt-[max(0.65rem,env(safe-area-inset-top))] flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          {/* Top-Left Metallic Calendar & Agency Plate */}
          <div className="pointer-events-auto game-hud-plate rounded-2xl px-4 py-2.5 flex items-center gap-4">
            <div className="bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 rounded-xl px-3 py-1.5 text-center shadow-inner">
              <div className="font-y2k text-[10px] font-black leading-none">{dateInfo.year}</div>
              <div className="font-serif-hk text-sm font-black leading-tight mt-0.5">
                {dateInfo.month}月 W{dateInfo.weekOfMonth}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-hk font-black text-base md:text-lg text-white">{state.companyName}</span>
                <span className="text-[10px] font-y2k text-amber-300/90 px-2 py-0.5 rounded bg-black/50 border border-amber-400/30">
                  WK {state.week}/{TOTAL_WEEKS}
                </span>
              </div>
              <div className="flex items-center gap-3.5 mt-1 text-xs">
                <span className="flex items-center gap-1 font-y2k font-bold text-emerald-300">
                  <Coins className="w-3.5 h-3.5" /> {formatHKD(state.money)}
                </span>
                <span className="flex items-center gap-1 font-y2k font-bold text-amber-300">
                  <Star className="w-3.5 h-3.5" /> {state.reputation}
                </span>
                <span className="flex items-center gap-1 font-y2k font-bold text-sky-300">
                  <Users className="w-3.5 h-3.5" /> {playerArtists.length}/{MAX_ROSTER}
                </span>
                <span className="hidden sm:flex items-center gap-1 text-[11px] text-amber-200">
                  AP
                  {[0, 1].map((i) => (
                    <span
                      key={i}
                      className={`w-2.5 h-2.5 rotate-45 border ${
                        i < state.actionPoints ? 'bg-amber-400 border-amber-100' : 'bg-slate-800 border-slate-600'
                      }`}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>

          {/* Top-Right Compact News Pill & Audio/Save */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden xl:flex items-center max-w-sm overflow-hidden game-hud-plate rounded-xl px-3 py-2 text-xs text-amber-200">
              <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px] font-black mr-2 shrink-0">
                快訊
              </span>
              <span className="truncate">{state.news[0]?.headline}</span>
            </div>

            {/* 4-Track Y2K Music Jukebox Controls */}
            <div className="game-hud-plate rounded-xl px-2.5 py-1.5 flex items-center gap-1.5">
              <button
                onClick={() => {
                  const playing = sound.toggleBgm();
                  setBgmOn(playing);
                }}
                className={`p-1 rounded-lg cursor-pointer transition-colors ${bgmOn ? 'text-amber-300' : 'text-slate-500'}`}
                title="開關背景音樂"
              >
                <Music className={`w-4 h-4 ${bgmOn ? 'animate-pulse' : ''}`} />
              </button>
              <span className="hidden sm:inline text-[11px] font-bold text-amber-200 max-w-[84px] truncate">
                {BGM_TRACKS.find((t) => t.id === trackId)?.name}
              </span>
              <button
                onClick={() => {
                  const nextTrack = sound.nextTrack();
                  setTrackId(nextTrack.id);
                  setBgmOn(true);
                  showToast(`🎵 切換背景音樂：《${nextTrack.name}》（${nextTrack.mood}）`, 'info');
                }}
                className="p-1 rounded-lg text-slate-300 hover:text-amber-300 cursor-pointer"
                title="切換下一首千禧配樂"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => {
                sound.enabled = !sfxOn;
                setSfxOn(!sfxOn);
              }}
              className="game-btn-dock p-2.5 rounded-xl text-slate-300 cursor-pointer"
              title="開關音效"
            >
              {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={handleManualSave}
              className="game-btn-dock px-3.5 py-2.5 rounded-xl text-xs font-black text-amber-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 text-amber-400" />
              存檔
            </button>
          </div>
        </div>
      )}

      {/* CENTER INTERACTIVE OFFICE STAGE: 4 LIVE ARTISTS STANDING IN TST PENTHOUSE */}
      {scene === 'office' && (
        <main className="relative z-10 flex-1 flex flex-col justify-end items-center px-3 sm:px-8 pb-28 sm:pb-24 pt-2 gap-2.5 min-h-0 overflow-y-auto">
          {/* Active Artist Visual Novel Dialogue Banner (never collides with top HUD) */}
          {selectedOfficeArtist && state.artists[selectedOfficeArtist]?.agency === 'player' && (
            <div className="w-full max-w-2xl game-frame rounded-2xl px-3.5 py-2 flex items-center gap-2.5 shadow-2xl shrink-0">
              <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-xs shrink-0">
                {state.artists[selectedOfficeArtist].name}
              </span>
              <p className="text-xs sm:text-sm text-amber-100 font-medium truncate">
                「{OFFICE_QUOTES[selectedOfficeArtist][quoteIdx % OFFICE_QUOTES[selectedOfficeArtist].length]}」
              </p>
            </div>
          )}

          <div className="w-full max-w-6xl grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-5 items-end">
            {playerArtists.map((artist, idx) => {
              const isSelected = selectedOfficeArtist === artist.id;

              return (
                <div
                  key={artist.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedOfficeArtist(artist.id);
                    setQuoteIdx((q) => q + 1);
                  }}
                  className={`relative group cursor-pointer transition-all duration-300 ${
                    isSelected ? '-translate-y-2' : 'hover:-translate-y-2'
                  }`}
                >
                  {/* Character Standee Frame */}
                  <div
                    className={`animate-breathe relative rounded-3xl overflow-hidden border-2 bg-slate-950/70 shadow-[0_20px_50px_rgba(0,0,0,0.85)] ${
                      isSelected ? 'border-amber-300 ring-2 ring-amber-400/50' : 'border-amber-300/50'
                    }`}
                    style={{ animationDelay: `${idx * 0.45}s` }}
                  >
                    <ArtistPortrait
                      artistId={artist.id}
                      size="standee"
                      expression={artist.stress >= 70 ? 'stressed' : artist.mood >= 80 ? 'happy' : 'normal'}
                      className="rounded-none ring-0"
                    />

                    {/* Bottom In-Game Character Nameplate Overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080614] via-[#080614]/90 to-transparent pt-10 pb-3 px-3">
                      <div className="flex items-center justify-between">
                        <span className="font-serif-hk text-lg font-black text-white drop-shadow">
                          {artist.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/50 text-amber-200 text-[10px] font-black">
                          人氣 {artist.fame}
                        </span>
                      </div>

                      {/* Mini Stamina & Loyalty Bar */}
                      <div className="flex items-center gap-3 mt-1.5 text-[10px]">
                        <span className="flex items-center gap-1 text-emerald-300 font-bold">
                          <Battery className="w-3 h-3" /> {artist.stamina}%
                        </span>
                        <span className="flex items-center gap-1 text-pink-300 font-bold">
                          <Heart className="w-3 h-3" /> {artist.loyalty}%
                        </span>
                        <span className="text-slate-300 truncate flex-1 text-right">
                          {artist.activeGig ? `🎬 ${artist.activeGig.gig.title}` : '📚 特訓排程中'}
                        </span>
                      </div>

                      {/* Quick Action Strip */}
                      <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            setDetailArtistId(artist.id);
                          }}
                          className="py-1.5 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-950 text-[11px] font-black text-amber-200 transition-colors cursor-pointer"
                        >
                          檔案・送禮
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            setOverlay('schedule');
                          }}
                          className="py-1.5 rounded-lg bg-white/10 hover:bg-rose-400 hover:text-slate-950 text-[11px] font-black text-rose-200 transition-colors cursor-pointer"
                        >
                          安排行程
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Empty Roster Recruitment Standees */}
            {Array.from({ length: emptySlots }).map((_, idx) => (
              <button
                key={`empty-${idx}`}
                onClick={() => {
                  sound.playConfirm();
                  setScene('map');
                }}
                className="aspect-[3/4] rounded-3xl border-2 border-dashed border-amber-400/35 bg-[#0c0a1c]/55 hover:bg-amber-500/15 hover:border-amber-300 transition-all flex flex-col items-center justify-center gap-2.5 text-amber-200/80 hover:text-amber-200 cursor-pointer backdrop-blur-sm"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-amber-300" />
                </div>
                <div className="font-serif-hk font-black text-sm">空缺巨星席位</div>
                <div className="text-[11px] text-slate-400">前往香江大地圖簽約</div>
              </button>
            ))}
          </div>
        </main>
      )}

      {/* BOTTOM BEVELED PC GAME COMMAND DOCK */}
      <div className="fixed bottom-0 inset-x-0 z-30 px-2.5 sm:px-4 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2 bg-gradient-to-t from-black/95 via-black/85 to-transparent pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1">
            <button
              onClick={() => {
                sound.playClick();
                setScene('office');
                setOverlay(overlay === 'schedule' ? 'none' : 'schedule');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'schedule' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <Calendar className="w-4 h-4 text-amber-300" />
              行程排程
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setScene('office');
                setOverlay(overlay === 'gigs' ? 'none' : 'gigs');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'gigs' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <Briefcase className="w-4 h-4 text-rose-300" />
              通告
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                {state.availableGigs.length}
              </span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setScene('office');
                setOverlay('album');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'album' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <Disc3 className="w-4 h-4 text-amber-400" />
              自訂出碟
            </button>

            <button
              onClick={() => {
                if (state.actionPoints < 1) {
                  sound.playWarning();
                  showToast('Live 舞台需要 1 點行動力，請先推進一週回復 AP！', 'warn');
                  return;
                }
                sound.playClick();
                setScene('office');
                setOverlay('concert');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'concert' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-pink-400" />
              Live演出
            </button>

            <button
              onClick={() => {
                if (state.actionPoints < 1) {
                  sound.playWarning();
                  showToast('記者會需要 1 點行動力，請先推進一週回復 AP！', 'warn');
                  return;
                }
                sound.playClick();
                setScene('office');
                setOverlay('press');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'press' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <Mic2 className="w-4 h-4 text-cyan-300" />
              記者會
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setOverlay('none');
                setScene(scene === 'map' ? 'office' : 'map');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                scene === 'map' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-300" />
              {scene === 'map' ? '辦公室' : '香江地圖'}
              {state.actionPoints > 0 && scene !== 'map' && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {state.actionPoints}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setScene('office');
                setOverlay(overlay === 'charts' ? 'none' : 'charts');
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 cursor-pointer ${
                overlay === 'charts' ? 'game-btn-dock-active text-amber-200' : 'game-btn-dock text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-purple-300" />
              流行榜
            </button>
          </div>

          {/* Primary Launch Week Button */}
          <button
            onClick={() => {
              sound.playConfirm();
              handleExecuteWeek();
            }}
            className="shrink-0 whitespace-nowrap game-btn-gold px-4 sm:px-5 py-2.5 rounded-2xl text-slate-950 font-black text-xs md:text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            開始本週行程
          </button>
        </div>
      </div>

      {/* IN-GAME FLOATING OVERLAY WINDOWS (Schedule / Gigs / Charts) */}
      {(overlay === 'schedule' || overlay === 'gigs' || overlay === 'charts') && (
        <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 pb-20">
          <div className="w-full max-w-6xl max-h-[84vh] game-frame rounded-3xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3.5 border-b border-amber-400/25 bg-black/40 shrink-0">
              <span className="font-serif-hk text-lg font-black text-amber-200">
                {overlay === 'schedule'
                  ? '📅 本週藝人行程排程表'
                  : overlay === 'gigs'
                    ? '🎬 香江娛樂通告中心'
                    : '🏆 四台流行榜＆《千禧娛樂週刊》'}
              </span>
              <button
                onClick={() => {
                  sound.playClick();
                  setOverlay('none');
                }}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {overlay === 'schedule' && (
                <ScheduleBoard
                  artists={playerArtists}
                  onUpdateSlot={handleUpdateSlot}
                  onExecuteWeek={handleExecuteWeek}
                  lastWeekLogs={state.lastWeekLogs}
                  onOpenArtistDetail={(id) => setDetailArtistId(id)}
                />
              )}
              {overlay === 'gigs' && (
                <GigCenter gigs={state.availableGigs} artists={playerArtists} onBookGig={handleBookGig} />
              )}
              {overlay === 'charts' && <ChartsAndNews state={state} />}
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ALBUM STUDIO WORKSHOP */}
      {overlay === 'album' && (
        <AlbumStudioModal
          artists={playerArtists}
          companyMoney={state.money}
          onRelease={handleReleaseCustomAlbum}
          onClose={() => setOverlay('none')}
        />
      )}

      {/* LIVE CONCERT RHYTHM STAGE MINI-GAME */}
      {overlay === 'concert' && (
        <ConcertMiniGame
          artists={playerArtists}
          onComplete={handleCompleteConcertMiniGame}
          onClose={() => {
            sound.startTrack(trackId);
            setOverlay('none');
          }}
        />
      )}

      {/* LIVE PRESS CONFERENCE Q&A */}
      {overlay === 'press' && (
        <PressConferenceModal
          artists={playerArtists}
          onComplete={handleCompletePress}
          onClose={() => setOverlay('none')}
        />
      )}

      {/* ANIMATED WEEKLY PLAYBACK THEATER */}
      {playbackWeek !== null && (
        <WeekPlaybackStage
          weekNumber={playbackWeek}
          artists={playerArtists}
          logs={state.lastWeekLogs}
          onFinish={handleFinishPlayback}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 max-w-md">
          <div
            className={`px-4 py-3 rounded-2xl border-2 shadow-2xl text-xs md:text-sm font-black backdrop-blur-md ${
              toast.tone === 'good'
                ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                : toast.tone === 'warn'
                  ? 'bg-rose-950/95 border-rose-400 text-rose-100'
                  : 'bg-slate-900/95 border-amber-400 text-amber-100'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      {/* Artist Detail Modal */}
      {detailArtistId && state.artists[detailArtistId] && (
        <ArtistDetailModal
          artist={state.artists[detailArtistId]}
          inventoryGifts={state.inventoryGifts}
          companyMoney={state.money}
          onGiveGift={handleGiveGift}
          onRenewContract={handleRenewContract}
          onClose={() => setDetailArtistId(null)}
        />
      )}

      {/* Visual Novel Story / Event Modal (plays after weekly playback closes) */}
      {playbackWeek === null && state.pendingEvent && !state.pendingAwards && (
        <StoryModal event={state.pendingEvent} onResolve={handleResolveEvent} />
      )}

      {/* Annual Awards Ceremony Modal */}
      {playbackWeek === null && state.pendingAwards && (
        <AwardsModal
          result={state.pendingAwards}
          isGrandFinale={state.gameOver}
          companyName={state.companyName}
          onClose={handleCloseAwards}
        />
      )}

      {/* 3-Year Grand Finale Screen */}
      {playbackWeek === null && state.gameOver && !state.pendingAwards && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl game-frame rounded-3xl p-8 text-center space-y-5">
            <Trophy className="w-16 h-16 text-amber-400 mx-auto" />
            <div className="text-xs font-y2k tracking-widest text-amber-300">2000–2002 GRAND FINALE</div>
            <h2 className="font-serif-hk text-4xl font-black text-white">
              終極評級：<span className="text-amber-300">{endingGrade.rank}</span> ・ {endingGrade.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{endingGrade.desc}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10">
                <div className="text-slate-400">累計總營收</div>
                <div className="font-y2k font-black text-emerald-300 text-sm mt-1">{formatHKD(state.totalRevenue)}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10">
                <div className="text-slate-400">最終聲望</div>
                <div className="font-y2k font-black text-amber-300 text-sm mt-1">{state.reputation}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10">
                <div className="text-slate-400">累計奪獎</div>
                <div className="font-y2k font-black text-rose-300 text-sm mt-1">{totalAwardsWon} 座</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/10">
                <div className="text-slate-400">紅館個唱</div>
                <div className="font-y2k font-black text-purple-300 text-sm mt-1">{state.totalConcertsHeld} 次</div>
              </div>
            </div>

            <button
              onClick={() => setState(null)}
              className="game-btn-gold inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-slate-950 font-black text-base cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              重開新一局千禧傳奇
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
