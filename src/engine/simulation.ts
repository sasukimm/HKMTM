import { ARTIST_STORYLINES, createInitialArtists } from '../data/artists';
import {
  GIG_TEMPLATES,
  INITIAL_RIVALS,
  MARKET_LEGENDS,
  REST_OPTIONS,
  TRAINING_COURSES,
} from '../data/gigsAndTraining';
import type {
  AgencyId,
  Artist,
  ArtistId,
  ArtistStats,
  AwardCeremonyResult,
  AwardWinner,
  ChartEntry,
  GameState,
  Gig,
  NewsItem,
  PendingEvent,
  StatKey,
  StoryChoice,
  WeekExecutionLog,
} from '../types/game';

export const MAX_ROSTER = 4;
export const TOTAL_WEEKS = 156; // 3 full years: 2000, 2001, 2002
export const OFFICE_WEEKLY_OVERHEAD = 28000;

export function weekToDate(week: number): { year: number; month: number; weekOfMonth: number; label: string } {
  const zeroBased = Math.max(0, week - 1);
  const year = 2000 + Math.floor(zeroBased / 52);
  const weekInYear = zeroBased % 52;
  const month = Math.min(12, Math.floor((weekInYear / 52) * 12) + 1);
  const weekOfMonth = (weekInYear % 4) + 1;
  return {
    year,
    month,
    weekOfMonth,
    label: `${year}年${month}月 第${weekOfMonth}週`,
  };
}

export function formatHKD(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  if (abs >= 10000000) {
    return `${sign}HK$${(abs / 10000).toFixed(0)}萬`;
  }
  return `${sign}HK$${abs.toLocaleString('en-US')}`;
}

export function getAgencyName(agencyId: AgencyId, companyName: string): string {
  if (agencyId === 'player') return companyName;
  if (agencyId === 'free') return '自由身';
  const found = INITIAL_RIVALS.find((r) => r.id === agencyId);
  return found ? found.name : '獨立公司';
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getPlayerArtists(state: GameState): Artist[] {
  return Object.values(state.artists).filter((a) => a.agency === 'player');
}

export function getArtistOverall(artist: Artist): number {
  const s = artist.stats;
  return Math.round((s.vocal + s.acting + s.charm + s.talent + s.wit + s.dance) / 6);
}

export function generateWeeklyGigs(week: number, reputation: number, existing: Gig[]): Gig[] {
  // Keep non-expired gigs (max 8)
  const kept = existing.filter((g) => g.expiresWeek >= week).slice(0, 6);
  const pool = [...kept];

  const desiredCount = 9;
  let attempts = 0;
  while (pool.length < desiredCount && attempts < 30) {
    attempts++;
    const template = GIG_TEMPLATES[randInt(0, GIG_TEMPLATES.length - 1)];
    // Gate S-tier gigs to week 16+ or reputation 250+
    if (template.tier === 'S' && week < 16 && reputation < 250) continue;
    if (template.tier === 'A' && week < 6 && reputation < 120) continue;
    if (pool.some((g) => g.title === template.title)) continue;

    pool.push({
      ...template,
      id: `gig_${week}_${attempts}_${Math.random().toString(36).slice(2, 6)}`,
      expiresWeek: week + randInt(3, 6),
    });
  }

  return pool.sort((a, b) => {
    const order = { S: 0, A: 1, B: 2, C: 3 };
    return order[a.tier] - order[b.tier];
  });
}

function buildInitialCharts(): { musicChart: ChartEntry[]; filmChart: ChartEntry[] } {
  const musicChart: ChartEntry[] = MARKET_LEGENDS.map((leg, i) => ({
    rank: i + 1,
    prevRank: i + 1,
    title: leg.song,
    artistName: leg.name,
    agencyName: leg.agency,
    isPlayer: false,
    score: leg.power * 10 - i * 18,
    weeksOnChart: randInt(2, 8),
    category: 'music',
  }));

  // Add Sammi & Nicholas initial chart presence
  musicChart.push(
    {
      rank: 7,
      prevRank: 7,
      title: '發熱發亮',
      artistName: '鄭秀文',
      artistId: 'sammi',
      agencyName: '金牌大風製作',
      isPlayer: false,
      score: 760,
      weeksOnChart: 4,
      category: 'music',
    },
    {
      rank: 8,
      prevRank: 8,
      title: '非走不可',
      artistName: '謝霆鋒',
      artistId: 'nicholas',
      agencyName: '英皇盛世娛樂',
      isPlayer: false,
      score: 740,
      weeksOnChart: 3,
      category: 'music',
    }
  );

  const filmChart: ChartEntry[] = MARKET_LEGENDS.slice(0, 5).map((leg, i) => ({
    rank: i + 1,
    prevRank: i + 1,
    title: leg.film,
    artistName: leg.name,
    agencyName: leg.agency,
    isPlayer: false,
    score: 2600 - i * 320, // in 10k HKD (票房)
    weeksOnChart: randInt(1, 5),
    category: 'film',
  }));

  return { musicChart, filmChart };
}

export function createNewGame(
  companyName: string,
  managerName: string,
  originBonus: 'music' | 'film' | 'capital',
  starterArtistId: ArtistId
): GameState {
  const artists = createInitialArtists();

  // Sign starter artist for free (already part of founding roster!)
  const starter = artists[starterArtistId];
  starter.agency = 'player';
  starter.contractWeeksLeft = 52;
  starter.loyalty = Math.min(100, starter.loyalty + 12);

  if (originBonus === 'music') {
    starter.stats.vocal = clamp(starter.stats.vocal + 6, 1, 100);
    starter.stats.talent = clamp(starter.stats.talent + 6, 1, 100);
  } else if (originBonus === 'film') {
    starter.stats.acting = clamp(starter.stats.acting + 6, 1, 100);
    starter.stats.charm = clamp(starter.stats.charm + 6, 1, 100);
  }

  const startMoney = originBonus === 'capital' ? 2800000 : 1850000;
  const startRep = originBonus === 'capital' ? 100 : 140;
  const { musicChart, filmChart } = buildInitialCharts();

  const initialNews: NewsItem[] = [
    {
      id: 'news_init_1',
      week: 1,
      year: 2000,
      headline: `千禧娛樂新勢力！「${companyName}」於尖沙咀掛牌成立，力捧${starter.name}！`,
      body: `資深經理人${managerName}宣佈自立門戶成立「${companyName}」，頭炮簽下備受矚目嘅${starter.name}，正式向英皇盛世、金牌大風與寰亞星夢宣戰！`,
      tag: '頭條',
      isPlayerRelated: true,
    },
    {
      id: 'news_init_2',
      week: 1,
      year: 2000,
      headline: '2000年香江樂壇大洗牌：新世代天王天后爭霸戰正式揭幕！',
      body: '踏入千禧年，各大唱片公司與電影巨頭積極招兵買馬，容祖兒、楊千嬅、陳奕迅等炙手可熱新星成為全城爭搶焦點。',
      tag: '樂壇',
      isPlayerRelated: false,
    },
  ];

  return {
    started: true,
    companyName,
    managerName,
    originBonus,
    week: 1,
    money: startMoney,
    reputation: startRep,
    actionPoints: 2,
    artists,
    rivals: INITIAL_RIVALS.map((r) => ({ ...r })),
    availableGigs: generateWeeklyGigs(1, startRep, []),
    musicChart,
    filmChart,
    news: initialNews,
    inventoryGifts: { honey_lozenge: 1 },
    completedAwards: [],
    pendingAwards: null,
    pendingEvent: null,
    lastWeekLogs: [],
    gameOver: false,
    totalRevenue: 0,
    totalAlbumsReleased: 0,
    totalConcertsHeld: 0,
  };
}

export function checkGigEligibility(artist: Artist, gig: Gig): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (artist.fame < gig.reqFame) {
    reasons.push(`人氣需達 ${gig.reqFame}（現有 ${artist.fame}）`);
  }
  const statLabels: Record<StatKey, string> = {
    vocal: '唱功',
    acting: '演技',
    charm: '儀態',
    talent: '才藝',
    wit: '口才',
    dance: '舞技',
  };
  for (const [k, v] of Object.entries(gig.reqStats)) {
    const key = k as StatKey;
    if (v && artist.stats[key] < v) {
      reasons.push(`${statLabels[key]}需達 ${v}（現有 ${artist.stats[key]}）`);
    }
  }
  return { ok: reasons.length === 0, reasons };
}

export function attemptBookGig(
  state: GameState,
  artistId: ArtistId,
  gigId: string
): { newState: GameState; success: boolean; message: string } {
  const artist = state.artists[artistId];
  const gig = state.availableGigs.find((g) => g.id === gigId);
  if (!artist || !gig) {
    return { newState: state, success: false, message: '找不到通告或藝人資料。' };
  }
  if (artist.activeGig) {
    return { newState: state, success: false, message: `${artist.name} 目前已有進行中通告「${artist.activeGig.gig.title}」，請先完成！` };
  }

  const elig = checkGigEligibility(artist, gig);
  if (!elig.ok) {
    return { newState: state, success: false, message: `條件未達標：${elig.reasons.join('、')}` };
  }

  // Audition check vs rival agency
  if (gig.auditionDifficulty > 0) {
    const overall = getArtistOverall(artist);
    const fameBoost = Math.min(20, artist.fame / 25);
    const repBoost = Math.min(12, state.reputation / 60);
    const playerScore = overall + fameBoost + repBoost + randInt(-6, 10);
    if (playerScore < gig.auditionDifficulty) {
      const rival = state.rivals[randInt(0, state.rivals.length - 1)];
      const updatedGigs = state.availableGigs.filter((g) => g.id !== gigId);
      const newsItem: NewsItem = {
        id: `news_aud_fail_${state.week}_${Math.random()}`,
        week: state.week,
        year: weekToDate(state.week).year,
        headline: `試鏡失利！${rival.name}力壓${artist.name}奪走《${gig.title}》！`,
        body: `競爭對手${rival.name}憑藉強大資源於最後關頭截糊成功，${artist.name}需繼續特訓提升實力與人氣再戰！`,
        tag: '影視',
        isPlayerRelated: true,
      };
      return {
        newState: {
          ...state,
          availableGigs: updatedGigs,
          news: [newsItem, ...state.news].slice(0, 40),
        },
        success: false,
        message: `試鏡競爭激烈！${rival.name} 截糊奪走《${gig.title}》，建議再提升屬性與人氣！`,
      };
    }
  }

  // Success! Assign gig and auto-fill first slot if idle
  const updatedArtist: Artist = {
    ...artist,
    activeGig: {
      gig,
      slotsCompleted: 0,
      qualityScore: 0,
    },
    weeklyPlan: [
      { type: 'gig', targetId: gig.id, label: gig.title },
      artist.weeklyPlan[1],
      artist.weeklyPlan[2],
    ],
  };

  return {
    newState: {
      ...state,
      artists: { ...state.artists, [artistId]: updatedArtist },
      availableGigs: state.availableGigs.filter((g) => g.id !== gigId),
    },
    success: true,
    message: `成功簽下通告「${gig.title}」！已自動排入 ${artist.name} 本週首段行程。`,
  };
}

export function advanceWeek(state: GameState): GameState {
  const nextWeek = state.week + 1;
  const dateInfo = weekToDate(state.week);
  const logs: WeekExecutionLog[] = [];
  const newNews: NewsItem[] = [];

  let money = state.money - OFFICE_WEEKLY_OVERHEAD;
  let reputation = state.reputation;
  let totalRevenue = state.totalRevenue;
  let totalAlbumsReleased = state.totalAlbumsReleased;
  let totalConcertsHeld = state.totalConcertsHeld;

  const updatedArtists: Record<ArtistId, Artist> = { ...state.artists };
  let musicChart: ChartEntry[] = state.musicChart.map((c) => ({ ...c, prevRank: c.rank, weeksOnChart: c.weeksOnChart + 1, score: Math.max(200, c.score - randInt(25, 60)) }));
  let filmChart: ChartEntry[] = state.filmChart.map((c) => ({ ...c, prevRank: c.rank, weeksOnChart: c.weeksOnChart + 1, score: Math.max(300, c.score - randInt(120, 260)) }));

  // 1. Execute schedules for player's artists
  const playerIds = (Object.keys(updatedArtists) as ArtistId[]).filter(
    (id) => updatedArtists[id].agency === 'player'
  );

  for (const id of playerIds) {
    const a: Artist = {
      ...updatedArtists[id],
      stats: { ...updatedArtists[id].stats },
      worksCount: { ...updatedArtists[id].worksCount },
      activeGig: updatedArtists[id].activeGig
        ? { ...updatedArtists[id].activeGig }
        : null,
      weeklyPlan: [...updatedArtists[id].weeklyPlan] as Artist['weeklyPlan'],
    };

    // Weekly salary
    money -= a.weeklySalary;
    a.contractWeeksLeft = Math.max(0, a.contractWeeksLeft - 1);

    for (let slotIdx = 0; slotIdx < 3; slotIdx++) {
      const slot = a.weeklyPlan[slotIdx];
      const statDeltas: Partial<ArtistStats> = {};
      let slotMoney = 0;
      let slotFame = 0;
      let outcome = '';
      let completedGigTitle: string | undefined;

      // Burnout protection: if stamina < 10, forced rest
      if (a.stamina < 10 && slot.type !== 'rest') {
        a.stamina = clamp(a.stamina + 24, 0, 100);
        a.stress = clamp(a.stress - 10, 0, 100);
        a.mood = clamp(a.mood - 6, 0, 100);
        outcome = '體力透支暈倒，被迫臨時取消行程休養！';
        logs.push({
          artistId: a.id,
          artistName: a.name,
          slotIndex: slotIdx,
          actionLabel: '體力透支',
          outcome,
          statDeltas,
          moneyDelta: 0,
          fameDelta: 0,
        });
        continue;
      }

      if (slot.type === 'rest') {
        const restOpt = REST_OPTIONS.find((r) => r.id === slot.targetId) || REST_OPTIONS[0];
        if (restOpt.cost > 0 && money >= restOpt.cost) {
          money -= restOpt.cost;
          slotMoney -= restOpt.cost;
        }
        a.stamina = clamp(a.stamina + restOpt.staminaGain, 0, 100);
        a.stress = clamp(a.stress - restOpt.stressRelief, 0, 100);
        a.mood = clamp(a.mood + restOpt.moodGain, 0, 100);
        if ('loyaltyGain' in restOpt && restOpt.loyaltyGain) {
          a.loyalty = clamp(a.loyalty + restOpt.loyaltyGain, 0, 100);
        }
        outcome = `${restOpt.name}完成，精力充沛！`;
      } else if (slot.type === 'training') {
        const course = TRAINING_COURSES.find((c) => c.id === slot.targetId) || TRAINING_COURSES[0];
        money -= course.cost;
        slotMoney -= course.cost;
        const moodFactor = a.mood >= 75 ? 1.15 : a.mood < 40 ? 0.75 : 1;
        const pGain = Math.max(2, Math.round(randInt(course.primaryGain[0], course.primaryGain[1]) * moodFactor));
        a.stats[course.primaryStat] = clamp(a.stats[course.primaryStat] + pGain, 1, 100);
        statDeltas[course.primaryStat] = pGain;

        if (course.secondaryStat && course.secondaryGain) {
          const sGain = randInt(course.secondaryGain[0], course.secondaryGain[1]);
          a.stats[course.secondaryStat] = clamp(a.stats[course.secondaryStat] + sGain, 1, 100);
          statDeltas[course.secondaryStat] = sGain;
        }
        a.stamina = clamp(a.stamina - course.staminaCost, 0, 100);
        a.stress = clamp(a.stress + course.stressDelta, 0, 100);
        outcome = `完成「${course.name}」，實力穩步躍升！`;
      } else if (slot.type === 'gig' && a.activeGig) {
        const gig = a.activeGig.gig;
        a.stamina = clamp(a.stamina - gig.staminaPerSlot, 0, 100);
        a.stress = clamp(a.stress + gig.stressPerSlot, 0, 100);
        const perfScore = getArtistOverall(a) + (a.mood >= 70 ? 12 : 0) + randInt(-5, 12);
        a.activeGig.slotsCompleted += 1;
        a.activeGig.qualityScore += perfScore;

        if (a.activeGig.slotsCompleted >= gig.slotsRequired) {
          // Gig Completed!
          const avgQuality = a.activeGig.qualityScore / gig.slotsRequired;
          const qualityMult = avgQuality >= 82 ? 1.3 : avgQuality >= 68 ? 1.1 : 0.95;
          const companyCut = Math.round(gig.pay * a.revenueShare * qualityMult);
          const fameGain = Math.round(gig.fameReward * qualityMult);

          money += companyCut;
          totalRevenue += companyCut;
          slotMoney += companyCut;
          a.fame = clamp(a.fame + fameGain, 0, 1000);
          slotFame += fameGain;
          reputation = clamp(reputation + Math.round(fameGain * 0.25), 0, 1000);
          a.mood = clamp(a.mood + 10, 0, 100);
          completedGigTitle = gig.title;

          if (gig.category === 'music') {
            a.worksCount.music += 1;
            totalAlbumsReleased += 1;
            const songTitle = a.unlockedSignatures.length > 0 && Math.random() > 0.45
              ? a.unlockedSignatures[a.unlockedSignatures.length - 1]
              : `${gig.title.replace(/.*《|》.*/g, '') || a.signatureSong}`;
            musicChart.push({
              rank: 99,
              prevRank: null,
              title: songTitle,
              artistName: a.name,
              artistId: a.id,
              agencyName: state.companyName,
              isPlayer: true,
              score: Math.round(a.stats.vocal * 5 + a.fame * 0.85 + avgQuality * 3.5),
              weeksOnChart: 1,
              category: 'music',
            });
            newNews.push({
              id: `news_music_${nextWeek}_${a.id}`,
              week: nextWeek,
              year: dateInfo.year,
              headline: `樂壇震撼！${a.name}新作《${songTitle}》強勢空降香港流行榜！`,
              body: `${state.companyName}旗下${a.name}推出「${gig.title}」，憑藉極高製作水準迅速稱霸各大電台與HMV銷量榜！`,
              tag: '樂壇',
              isPlayerRelated: true,
            });
          } else if (gig.category === 'film') {
            a.worksCount.film += 1;
            const boxOffice = Math.round(a.stats.acting * 18 + a.fame * 3.2 + avgQuality * 12);
            filmChart.push({
              rank: 99,
              prevRank: null,
              title: gig.title.replace(/.*《|》.*/g, '') || gig.title,
              artistName: a.name,
              artistId: a.id,
              agencyName: state.companyName,
              isPlayer: true,
              score: boxOffice,
              weeksOnChart: 1,
              category: 'film',
            });
            newNews.push({
              id: `news_film_${nextWeek}_${a.id}`,
              week: nextWeek,
              year: dateInfo.year,
              headline: `票房報捷！${a.name}主演《${gig.title}》大收 ${(boxOffice / 100).toFixed(1)} 千萬港元！`,
              body: `觀眾盛讚${a.name}演技脫胎換骨，勢必成為年底香港電影金像獎熱門黑馬！`,
              tag: '影視',
              isPlayerRelated: true,
            });
          } else if (gig.category === 'concert') {
            a.worksCount.concert += 1;
            totalConcertsHeld += 1;
            reputation = clamp(reputation + 60, 0, 1000);
            newNews.push({
              id: `news_concert_${nextWeek}_${a.id}`,
              week: nextWeek,
              year: dateInfo.year,
              headline: `紅館全場爆滿！${a.name}四面台個唱萬人齊唱震撼維港！`,
              body: `連場爆滿一票難求！${state.companyName}打造的紅館神話令整個香港娛樂圈為之側目！`,
              tag: '紅館',
              isPlayerRelated: true,
            });
          } else if (gig.category === 'ad') {
            a.worksCount.ad += 1;
          }

          outcome = `🎉 通告「${gig.title}」圓滿殺青！公司進帳 ${formatHKD(companyCut)}，人氣 +${fameGain}！`;
          a.activeGig = null;
          // Reset remaining gig slots in weeklyPlan to rest
          a.weeklyPlan = a.weeklyPlan.map((s) =>
            s.type === 'gig' ? { type: 'rest', targetId: 'rest_home', label: '居家休養' } : s
          ) as Artist['weeklyPlan'];
        } else {
          outcome = `推進通告《${gig.title}》（${a.activeGig.slotsCompleted}/${gig.slotsRequired}）`;
        }
      } else {
        // Fallback rest if gig was already completed earlier in the week
        a.stamina = clamp(a.stamina + 26, 0, 100);
        a.stress = clamp(a.stress - 16, 0, 100);
        outcome = '行程空檔自動休養回氣。';
      }

      logs.push({
        artistId: a.id,
        artistName: a.name,
        slotIndex: slotIdx,
        actionLabel: slot.label,
        outcome,
        statDeltas,
        moneyDelta: slotMoney,
        fameDelta: slotFame,
        completedGigTitle,
      });
    }

    // Stress penalty on loyalty/mood
    if (a.stress >= 80) {
      a.loyalty = clamp(a.loyalty - 5, 0, 100);
      a.mood = clamp(a.mood - 8, 0, 100);
    }

    updatedArtists[id] = a;
  }

  // 2. Rival AI Progression & Market Simulation
  const updatedRivals = state.rivals.map((rival) => {
    const rivalArtists = Object.values(updatedArtists).filter((a) => a.agency === rival.id);
    const powerGain = randInt(2, 6) + rivalArtists.length * 2;
    return {
      ...rival,
      power: rival.power + powerGain,
      reputation: clamp(rival.reputation + randInt(1, 4), 100, 1000),
    };
  });

  // Rival artists grow slowly and release occasional hits; contracts expire so player can sign them!
  for (const id of Object.keys(updatedArtists) as ArtistId[]) {
    const a = updatedArtists[id];
    if (a.agency !== 'player' && a.agency !== 'free') {
      const copy: Artist = { ...a, stats: { ...a.stats } };
      copy.contractWeeksLeft = Math.max(0, copy.contractWeeksLeft - 1);
      copy.fame = clamp(copy.fame + randInt(1, 5), 0, 980);
      const statKeys: StatKey[] = ['vocal', 'acting', 'charm', 'talent', 'wit', 'dance'];
      const rk = statKeys[randInt(0, statKeys.length - 1)];
      copy.stats[rk] = clamp(copy.stats[rk] + randInt(0, 2), 1, 98);

      if (copy.contractWeeksLeft === 0) {
        const oldAgency = getAgencyName(copy.agency, state.companyName);
        copy.agency = 'free';
        newNews.push({
          id: `news_free_${nextWeek}_${copy.id}`,
          week: nextWeek,
          year: dateInfo.year,
          headline: `重磅自由身！${copy.name}與${oldAgency}約滿回復自由身！`,
          body: `紅遍香江的${copy.name}正式約滿！各大娛樂公司虎視眈眈，現正是前往辦公室發起簽約的最佳時機！`,
          tag: '頭條',
          isPlayerRelated: false,
        });
      } else if (Math.random() < 0.08) {
        // Rival artist drops a chart single
        musicChart.push({
          rank: 99,
          prevRank: null,
          title: copy.signatureSong,
          artistName: copy.name,
          artistId: copy.id,
          agencyName: getAgencyName(copy.agency, state.companyName),
          isPlayer: false,
          score: Math.round(copy.stats.vocal * 5 + copy.fame * 0.8 + randInt(120, 220)),
          weeksOnChart: 1,
          category: 'music',
        });
      }
      updatedArtists[id] = copy;
    }
  }

  // Re-rank charts (keep top 10 music, top 6 film)
  const dedupMusic = new Map<string, ChartEntry>();
  for (const item of musicChart) {
    const key = `${item.artistName}_${item.title}`;
    const existing = dedupMusic.get(key);
    if (!existing || item.score > existing.score) {
      dedupMusic.set(key, item);
    }
  }
  musicChart = Array.from(dedupMusic.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const dedupFilm = new Map<string, ChartEntry>();
  for (const item of filmChart) {
    const key = `${item.artistName}_${item.title}`;
    const existing = dedupFilm.get(key);
    if (!existing || item.score > existing.score) {
      dedupFilm.set(key, item);
    }
  }
  filmChart = Array.from(dedupFilm.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  // 3. Check Storyline Event Triggers (Priority 1)
  let pendingEvent: PendingEvent | null = null;
  for (const id of playerIds) {
    const artist = updatedArtists[id];
    const chapters = ARTIST_STORYLINES[id];
    const nextChapter = chapters[artist.storyProgress];
    if (nextChapter) {
      const cond = nextChapter.triggerCondition;
      const meetsWeek = nextWeek >= cond.minWeek;
      const meetsFame = !cond.minFame || artist.fame >= cond.minFame;
      const meetsLoyalty = !cond.minLoyalty || artist.loyalty >= cond.minLoyalty;
      if (meetsWeek && meetsFame && meetsLoyalty) {
        pendingEvent = {
          type: 'story',
          artistId: id,
          chapter: nextChapter,
        };
        break;
      }
    }
  }

  // 4. Random Entertainment Event / Rival Poaching (Priority 2, if no story event)
  if (!pendingEvent && playerIds.length > 0 && Math.random() < 0.24) {
    const targetId = playerIds[randInt(0, playerIds.length - 1)];
    const target = updatedArtists[targetId];
    if (target.loyalty < 45) {
      const rival = updatedRivals[randInt(0, updatedRivals.length - 1)];
      pendingEvent = {
        type: 'poach',
        artistId: targetId,
        title: `挖角危機！${rival.name}高薪密會${target.name}`,
        backdrop: 'office',
        lines: [
          {
            speaker: '旁白',
            speakerId: 'narrator',
            text: `有行內線人報料，${rival.name}老闆${rival.boss}昨晚在半島酒店私下約見${target.name}，開出天價轉會費！`,
          },
          {
            speaker: target.name,
            speakerId: targetId,
            expression: 'stressed',
            text: `經理人，其實我最近壓力好大，對方開出嘅條件又的確好吸引……我想聽下你對我未來嘅承諾。`,
          },
        ],
        choices: [
          {
            label: '「即刻發放 HK$180,000 特別獎金，並承諾未來優先傾斜S級資源！」',
            subtext: '花費 HK$180,000・忠誠 +25・壓力 -15',
            moneyDelta: -180000,
            loyaltyDelta: 25,
            stressDelta: -15,
            expression: 'happy',
            outcomeText: `${target.name}深受感動，當場回絕了${rival.name}的挖角，決定與公司共進退！`,
          },
          {
            label: '「同佢深談一夜，用誠意同發展藍圖挽留，唔靠金錢靠信任！」',
            subtext: '忠誠 +12・人氣 +15',
            loyaltyDelta: 12,
            fameDelta: 15,
            expression: 'normal',
            outcomeText: `${target.name}被你的誠意打動，答應暫時留隊觀察，但之後要記得多關心對方心情！`,
          },
        ],
      };
    } else {
      // Fun Y2K HK random encounter
      const randRoll = randInt(0, 2);
      if (randRoll === 0) {
        pendingEvent = {
          type: 'random',
          artistId: targetId,
          title: '旺角西洋菜街街頭爆紅事件',
          backdrop: 'street',
          lines: [
            {
              speaker: '旁白',
              speakerId: 'narrator',
              text: `${target.name}在旺角唱片舖微服逛街時，被熱心歌迷認出並即場圍觀大合唱，吸引電視台娛樂新聞隊衝到現場採訪！`,
            },
            {
              speaker: target.name,
              speakerId: targetId,
              expression: 'happy',
              text: '經理人，現場啲Fans好熱情呀！我應唔應該順勢即席清唱一段答謝佢哋？',
            },
          ],
          choices: [
            {
              label: '「唱！順便叫記者影靚相，聽日一定上各大報紙頭版！」',
              subtext: '人氣 +35・口才 +3・公司聲望 +15',
              fameDelta: 35,
              statChanges: { wit: 3 },
              reputationDelta: 15,
              expression: 'sparkle',
              outcomeText: '即興街頭演出片段喺電視播出後口碑爆棚，全港觀眾大讚親民零架子！',
            },
            {
              label: '「親切簽名合照後低調離開，保持巨星神秘感。」',
              subtext: '儀態 +4・壓力 -8・人氣 +18',
              statChanges: { charm: 4 },
              stressDelta: -8,
              fameDelta: 18,
              expression: 'normal',
              outcomeText: '優雅大方嘅舉動令時尚雜誌大讚星味十足！',
            },
          ],
        };
      } else if (randRoll === 1) {
        pendingEvent = {
          type: 'random',
          artistId: targetId,
          title: '狗仔隊無中生有緋聞風波',
          backdrop: 'office',
          lines: [
            {
              speaker: '旁白',
              speakerId: 'narrator',
              text: `某八卦雜誌揚言下期將刊登${target.name}與神秘人出入蘭桂坊的模糊偷拍照，實情只是和工作人員食宵夜！`,
            },
            {
              speaker: target.name,
              speakerId: targetId,
              expression: 'stressed',
              text: '明明只係同班音樂人食碗雲吞麵啫，啲記者點解可以作故事作到咁誇張？',
            },
          ],
          choices: [
            {
              label: '「花費 HK$70,000 動用傳媒關係澄清兼出律師信，絕不姑息！」',
              subtext: '花費 HK$70,000・忠誠 +10・公司聲望 +15・壓力 -10',
              moneyDelta: -70000,
              loyaltyDelta: 10,
              reputationDelta: 15,
              stressDelta: -10,
              expression: 'happy',
              outcomeText: '雜誌社乖乖撤稿道歉！行內人都知道你的經理人公司極度護短有擔當。',
            },
            {
              label: '「一笑置之順勢借話題宣傳新作品，娛樂圈最緊要有新聞價值！」',
              subtext: '人氣 +28・壓力 +8・忠誠 -4',
              fameDelta: 28,
              stressDelta: 8,
              loyaltyDelta: -4,
              expression: 'normal',
              outcomeText: '雖然藝人有點無奈，但討論度暴增帶動曝光率上升！',
            },
          ],
        };
      } else {
        pendingEvent = {
          type: 'random',
          artistId: targetId,
          title: '金牌監製深夜賞識',
          backdrop: 'studio',
          lines: [
            {
              speaker: '旁白',
              speakerId: 'narrator',
              text: `香港樂壇金牌監製在錄音室走廊偶遇${target.name}，對其近期表現讚不絕口，提出可以額外指點一節私密大師課！`,
            },
          ],
          choices: [
            {
              label: '「千載難逢！即刻請教音樂與舞台演繹秘訣！」',
              subtext: '唱功 +5・才藝 +5・心情 +10',
              statChanges: { vocal: 5, talent: 5 },
              fameDelta: 15,
              expression: 'sparkle',
              outcomeText: '經過名師點撥，${target.name}豁然開朗，實力更上一層樓！'.replace('${target.name}', target.name),
            },
          ],
        };
      }
    }
  }

  // 5. Annual Awards Ceremony at Weeks 52, 104, 156!
  let pendingAwards: AwardCeremonyResult | null = null;
  if (state.week === 52 || state.week === 104 || state.week === 156) {
    pendingAwards = calculateAnnualAwards(
      dateInfo.year,
      updatedArtists,
      state.companyName,
      reputation,
      updatedRivals,
      musicChart
    );
    money += pendingAwards.bonusMoney;
    reputation = clamp(reputation + pendingAwards.bonusReputation, 0, 1000);
    // Record awards on winning player artists
    for (const w of pendingAwards.winners) {
      if (w.isPlayer) {
        const found = Object.values(updatedArtists).find((a) => a.name === w.winnerName);
        if (found) {
          found.awardsWon = [...found.awardsWon, `${dateInfo.year} ${w.awardName}`];
        }
      }
    }
  }

  const isGameOver = nextWeek > TOTAL_WEEKS;

  return {
    ...state,
    week: isGameOver ? TOTAL_WEEKS : nextWeek,
    money,
    reputation,
    actionPoints: 2,
    artists: updatedArtists,
    rivals: updatedRivals,
    availableGigs: generateWeeklyGigs(nextWeek, reputation, state.availableGigs),
    musicChart,
    filmChart,
    news: [...newNews, ...state.news].slice(0, 40),
    pendingEvent,
    pendingAwards,
    completedAwards: pendingAwards
      ? [...state.completedAwards, pendingAwards]
      : state.completedAwards,
    lastWeekLogs: logs,
    gameOver: isGameOver,
    totalRevenue,
    totalAlbumsReleased,
    totalConcertsHeld,
  };
}

function calculateAnnualAwards(
  year: number,
  artists: Record<ArtistId, Artist>,
  companyName: string,
  playerRep: number,
  rivals: GameState['rivals'],
  musicChart: ChartEntry[]
): AwardCeremonyResult {
  const all = Object.values(artists);
  const males = all.filter((a) => a.gender === 'M');
  const females = all.filter((a) => a.gender === 'F');

  const bestMale = males.sort((a, b) => b.stats.vocal * 4 + b.fame - (a.stats.vocal * 4 + a.fame))[0];
  const bestFemale = females.sort((a, b) => b.stats.vocal * 4 + b.fame - (a.stats.vocal * 4 + a.fame))[0];
  const bestActor = males.sort((a, b) => b.stats.acting * 4 + b.fame - (a.stats.acting * 4 + a.fame))[0];
  const bestActress = females.sort((a, b) => b.stats.acting * 4 + b.fame - (a.stats.acting * 4 + a.fame))[0];
  const topSong = musicChart[0];

  const topRival = [...rivals].sort((a, b) => b.reputation - a.reputation)[0];
  const playerWinsAgency = playerRep >= topRival.reputation;

  const winners: AwardWinner[] = [
    {
      awardName: '叱咤樂壇男歌手金獎',
      winnerName: bestMale.name,
      agencyName: getAgencyName(bestMale.agency, companyName),
      isPlayer: bestMale.agency === 'player',
    },
    {
      awardName: '叱咤樂壇女歌手金獎',
      winnerName: bestFemale.name,
      agencyName: getAgencyName(bestFemale.agency, companyName),
      isPlayer: bestFemale.agency === 'player',
    },
    {
      awardName: '年度至尊金曲大獎',
      winnerName: topSong ? topSong.artistName : bestFemale.name,
      agencyName: topSong ? topSong.agencyName : getAgencyName(bestFemale.agency, companyName),
      isPlayer: topSong ? topSong.isPlayer : bestFemale.agency === 'player',
      workTitle: topSong ? `《${topSong.title}》` : `《${bestFemale.signatureSong}》`,
    },
    {
      awardName: '香港電影金像獎最佳男主角',
      winnerName: bestActor.name,
      agencyName: getAgencyName(bestActor.agency, companyName),
      isPlayer: bestActor.agency === 'player',
    },
    {
      awardName: '香港電影金像獎最佳女主角',
      winnerName: bestActress.name,
      agencyName: getAgencyName(bestActress.agency, companyName),
      isPlayer: bestActress.agency === 'player',
    },
    {
      awardName: '香江年度最佳經理人公司',
      winnerName: playerWinsAgency ? companyName : topRival.name,
      agencyName: playerWinsAgency ? companyName : topRival.name,
      isPlayer: playerWinsAgency,
    },
  ];

  const playerAwardsCount = winners.filter((w) => w.isPlayer).length;
  return {
    year,
    winners,
    playerAwardsCount,
    bonusMoney: playerAwardsCount * 450000,
    bonusReputation: playerAwardsCount * 40,
  };
}

export function applyEventChoice(state: GameState, choice: StoryChoice): GameState {
  const ev = state.pendingEvent;
  if (!ev) return state;

  let money = state.money + (choice.moneyDelta || 0);
  let reputation = clamp(state.reputation + (choice.reputationDelta || 0), 0, 1000);
  const updatedArtists = { ...state.artists };

  if (ev.artistId && updatedArtists[ev.artistId]) {
    const a: Artist = {
      ...updatedArtists[ev.artistId],
      stats: { ...updatedArtists[ev.artistId].stats },
      unlockedSignatures: [...updatedArtists[ev.artistId].unlockedSignatures],
    };

    if (choice.statChanges) {
      for (const [k, delta] of Object.entries(choice.statChanges)) {
        const key = k as StatKey;
        if (delta) a.stats[key] = clamp(a.stats[key] + delta, 1, 100);
      }
    }
    if (choice.fameDelta) a.fame = clamp(a.fame + choice.fameDelta, 0, 1000);
    if (choice.loyaltyDelta) a.loyalty = clamp(a.loyalty + choice.loyaltyDelta, 0, 100);
    if (choice.stressDelta) a.stress = clamp(a.stress + choice.stressDelta, 0, 100);
    if (choice.unlockSong && !a.unlockedSignatures.includes(choice.unlockSong)) {
      a.unlockedSignatures.push(choice.unlockSong);
    }
    if (ev.type === 'story' && ev.chapter) {
      a.storyProgress = Math.max(a.storyProgress, ev.chapter.chapter);
    }

    updatedArtists[ev.artistId] = a;
  }

  return {
    ...state,
    money,
    reputation,
    artists: updatedArtists,
    pendingEvent: null,
  };
}
