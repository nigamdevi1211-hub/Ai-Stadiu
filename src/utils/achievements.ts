export interface PlayerProgress {
  totalPoints: number;
  quizBestScore: number;
  quizTotalCorrect: number;
  tttWins: number;
  tttDraws: number;
  mathBestScore: number;
  mathBestStreak: number;
  memoryCompletions: number;
  memoryBestMoves: number | null;
  unlockedIds: string[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardPoints: number;
  tier: "कांस्य" | "रजत" | "स्वर्ण";
}

export const ACHIEVEMENTS: ReadonlyArray<AchievementDef> = [
  {
    id: "first_quiz_win",
    title: "ज्ञान की शुरुआत",
    description: "ज्ञान परीक्षा (Quiz) में अपना पहला सही उत्तर दें।",
    rewardPoints: 15,
    tier: "कांस्य",
  },
  {
    id: "quiz_scholar",
    title: "क्विज़ विद्वान",
    description: "एक ही सत्र या कुल मिलाकर क्विज़ में 5 सही उत्तर पाएं।",
    rewardPoints: 35,
    tier: "रजत",
  },
  {
    id: "ttt_victor",
    title: "रणनीति विजेता",
    description: "टिक-टैक-टो में कंप्यूटर (O) को हराकर जीत हासिल करें।",
    rewardPoints: 30,
    tier: "कांस्य",
  },
  {
    id: "math_whiz",
    title: "गणित के जादूगर",
    description: "तेज़ मैथ चैलेंज में 50+ स्कोर या 5 लगातार सही जवाब बनाएं।",
    rewardPoints: 40,
    tier: "रजत",
  },
  {
    id: "memory_master",
    title: "तेज़ याददाश्त",
    description: "मेमोरी मैच गेम की सभी 8 जोड़ियाँ सफलतापूर्वक मिलाएं।",
    rewardPoints: 40,
    tier: "रजत",
  },
  {
    id: "all_rounder",
    title: "ऑल-राउंडर चैंपियन",
    description: "क्विज़, टिक-टैक-टो, मैथ और मेमोरी — चारों में जीत या अंक अर्जित करें।",
    rewardPoints: 75,
    tier: "स्वर्ण",
  },
];

export const PROGRESS_STORAGE_KEY = "viraj_smart_app_progress_v1";

export function createInitialProgress(): PlayerProgress {
  return {
    totalPoints: 0,
    quizBestScore: 0,
    quizTotalCorrect: 0,
    tttWins: 0,
    tttDraws: 0,
    mathBestScore: 0,
    mathBestStreak: 0,
    memoryCompletions: 0,
    memoryBestMoves: null,
    unlockedIds: [],
  };
}

export function evaluateAchievements(
  progress: PlayerProgress
): { nextProgress: PlayerProgress; newlyUnlocked: AchievementDef[] } {
  const existing = new Set(progress.unlockedIds);
  const newlyUnlocked: AchievementDef[] = [];

  const qualifies: Record<string, boolean> = {
    first_quiz_win: progress.quizTotalCorrect >= 1,
    quiz_scholar: progress.quizBestScore >= 5 || progress.quizTotalCorrect >= 5,
    ttt_victor: progress.tttWins >= 1,
    math_whiz: progress.mathBestScore >= 50 || progress.mathBestStreak >= 5,
    memory_master: progress.memoryCompletions >= 1,
    all_rounder:
      progress.quizTotalCorrect >= 1 &&
      progress.tttWins >= 1 &&
      progress.mathBestScore >= 10 &&
      progress.memoryCompletions >= 1,
  };

  let bonusPoints = 0;
  for (const def of ACHIEVEMENTS) {
    if (!existing.has(def.id) && qualifies[def.id]) {
      existing.add(def.id);
      newlyUnlocked.push(def);
      bonusPoints += def.rewardPoints;
    }
  }

  return {
    nextProgress: {
      ...progress,
      totalPoints: progress.totalPoints + bonusPoints,
      unlockedIds: Array.from(existing),
    },
    newlyUnlocked,
  };
}

export type ProgressEvent =
  | { type: "quiz_correct"; sessionScore: number }
  | { type: "ttt_win" }
  | { type: "ttt_draw" }
  | { type: "math_correct"; pointsEarned: number; sessionScore: number; streak: number }
  | { type: "memory_complete"; moves: number };

export function applyProgressEvent(
  current: PlayerProgress,
  event: ProgressEvent
): { nextProgress: PlayerProgress; newlyUnlocked: AchievementDef[] } {
  const updated: PlayerProgress = { ...current };

  switch (event.type) {
    case "quiz_correct":
      updated.totalPoints += 10;
      updated.quizTotalCorrect += 1;
      updated.quizBestScore = Math.max(updated.quizBestScore, event.sessionScore);
      break;
    case "ttt_win":
      updated.totalPoints += 20;
      updated.tttWins += 1;
      break;
    case "ttt_draw":
      updated.totalPoints += 5;
      updated.tttDraws += 1;
      break;
    case "math_correct":
      updated.totalPoints += event.pointsEarned;
      updated.mathBestScore = Math.max(updated.mathBestScore, event.sessionScore);
      updated.mathBestStreak = Math.max(updated.mathBestStreak, event.streak);
      break;
    case "memory_complete": {
      const efficiencyBonus = event.moves <= 14 ? 20 : 0;
      updated.totalPoints += 30 + efficiencyBonus;
      updated.memoryCompletions += 1;
      updated.memoryBestMoves =
        updated.memoryBestMoves === null
          ? event.moves
          : Math.min(updated.memoryBestMoves, event.moves);
      break;
    }
  }

  return evaluateAchievements(updated);
}

export function loadProgress(): PlayerProgress {
  if (typeof window === "undefined") return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
