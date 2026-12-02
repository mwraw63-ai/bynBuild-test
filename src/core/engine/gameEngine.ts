import { REWARD_RULES } from '../config/brand';
import {
  AchievementDefinition,
  AppDatabaseState,
  DailyChallengeRecord,
  GameSession,
  Level,
  Question,
  SessionAnswer,
  UserProgress,
} from '../../shared/models/types';

/** Local calendar date key YYYY-MM-DD */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

/** Normalize Arabic text for accurate Fill-in-the-Blank comparison */
export function normalizeArabicAnswer(input: string): string {
  return input
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Remove tashkeel diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function checkAnswerCorrectness(question: Question, userAnswer: string): boolean {
  const normUser = normalizeArabicAnswer(userAnswer);
  if (!normUser) return false;
  if (normalizeArabicAnswer(question.correctAnswer) === normUser) {
    return true;
  }
  if (question.acceptedAliases?.some((alias) => normalizeArabicAnswer(alias) === normUser)) {
    return true;
  }
  return false;
}

/** Deterministic PRNG seeded by date string for daily challenge */
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleQuestions<T>(items: T[], seed?: number): T[] {
  const copy = [...items];
  let s = seed ?? Math.floor(Math.random() * 1_000_000_000);
  for (let i = copy.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function selectDailyChallengeQuestions(
  allQuestions: Question[],
  dateKey: string,
  count = 7
): Question[] {
  const seed = hashString(`medar-daily-${dateKey}`);
  const shuffled = shuffleQuestions(allQuestions, seed);
  const picked: Question[] = [];
  const usedIds = new Set<string>();
  const usedCategories = new Set<string>();

  // First pass: maximize category variety
  for (const q of shuffled) {
    if (picked.length >= count) break;
    if (!usedIds.has(q.id) && !usedCategories.has(q.categoryId)) {
      picked.push(q);
      usedIds.add(q.id);
      usedCategories.add(q.categoryId);
    }
  }

  // Second pass: fill remaining slots
  for (const q of shuffled) {
    if (picked.length >= count) break;
    if (!usedIds.has(q.id)) {
      picked.push(q);
      usedIds.add(q.id);
    }
  }

  return picked;
}

export function isLevelUnlocked(level: Level, progress: UserProgress): boolean {
  if (!level.requiredPreviousLevelId) return true;
  const prev = progress.levelProgress[level.requiredPreviousLevelId];
  return Boolean(prev && prev.completed && prev.stars >= 1);
}

export function calculateStars(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  const ratio = correctCount / totalCount;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}

export function getUserLevelInfo(xp: number) {
  const perLevel = REWARD_RULES.xpPerUserLevel;
  const level = Math.floor(xp / perLevel) + 1;
  const currentLevelXp = xp % perLevel;
  const progressPercent = Math.round((currentLevelXp / perLevel) * 100);
  const titles = [
    'مبتدئ الفضول',
    'باحث متقدّم',
    'راصد المعرفة',
    'محلّل منطقي',
    'مفكّر بارع',
    'حكيم المِدار',
    'أستاذ الألغاز',
    'أسطورة المعرفة',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return {
    level,
    title,
    currentLevelXp,
    xpRequiredForNext: perLevel,
    progressPercent,
  };
}

export function createLevelSession(
  level: Level,
  levelQuestions: Question[]
): GameSession {
  const uniqueIds = Array.from(new Set(levelQuestions.map((q) => q.id)));
  const orderedIds = shuffleQuestions(uniqueIds);
  return {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    mode: 'level',
    levelId: level.id,
    categoryId: level.categoryId,
    questionIds: orderedIds,
    currentIndex: 0,
    answers: [],
    eliminatedOptionIndices: {},
    revealedHints: [],
    score: 0,
    startedAt: new Date().toISOString(),
    elapsedSeconds: 0,
    status: 'in_progress',
  };
}

export function createDailySession(
  allQuestions: Question[],
  dateKey: string
): GameSession {
  const picked = selectDailyChallengeQuestions(allQuestions, dateKey, 7);
  return {
    id: `daily_${dateKey}_${Date.now()}`,
    mode: 'daily',
    dailyDate: dateKey,
    questionIds: picked.map((q) => q.id),
    currentIndex: 0,
    answers: [],
    eliminatedOptionIndices: {},
    revealedHints: [],
    score: 0,
    startedAt: new Date().toISOString(),
    elapsedSeconds: 0,
    status: 'in_progress',
  };
}

export function submitAnswerToSession(
  session: GameSession,
  question: Question,
  selectedAnswer: string,
  timeSpentSeconds: number,
  isSkipped = false
): { updatedSession: GameSession; answerRecord: SessionAnswer } {
  // Prevent duplicate submission for the same question
  const alreadyAnswered = session.answers.some((a) => a.questionId === question.id);
  if (alreadyAnswered) {
    const existing = session.answers.find((a) => a.questionId === question.id)!;
    return { updatedSession: session, answerRecord: existing };
  }

  const isCorrect = !isSkipped && checkAnswerCorrectness(question, selectedAnswer);
  const pointsEarned = isCorrect ? question.points : 0;

  const answerRecord: SessionAnswer = {
    questionId: question.id,
    selectedAnswer,
    isCorrect,
    isSkipped,
    timeSpentSeconds: Math.max(0, Math.round(timeSpentSeconds)),
    pointsEarned,
    answeredAt: new Date().toISOString(),
  };

  const updatedSession: GameSession = {
    ...session,
    answers: [...session.answers, answerRecord],
    score: session.score + pointsEarned,
    elapsedSeconds: session.elapsedSeconds + Math.max(0, Math.round(timeSpentSeconds)),
  };

  return { updatedSession, answerRecord };
}

export function evaluateAchievements(
  state: AppDatabaseState,
  definitions: AchievementDefinition[],
  latestAccuracy: number
): string[] {
  const alreadyUnlocked = new Set(state.achievements.map((a) => a.achievementId));
  const completedLevelsCount = Object.values(state.progress.levelProgress).filter(
    (lp) => lp.completed
  ).length;
  const completedDailyCount = Object.values(state.dailyChallenges).filter(
    (dc) => dc.completed
  ).length;

  const newlyUnlocked: string[] = [];

  for (const def of definitions) {
    if (alreadyUnlocked.has(def.id)) continue;

    let unlocked = false;
    switch (def.id) {
      case 'first_correct':
        unlocked = state.progress.totalCorrectAnswers >= 1;
        break;
      case 'first_level':
        unlocked = completedLevelsCount >= 1;
        break;
      case 'five_levels':
        unlocked = completedLevelsCount >= 5;
        break;
      case 'ten_levels':
        unlocked = completedLevelsCount >= 10;
        break;
      case 'perfect_score':
        unlocked = latestAccuracy === 100;
        break;
      case 'streak_5':
        unlocked = state.progress.bestCorrectStreak >= 5;
        break;
      case 'streak_12':
        unlocked = state.progress.bestCorrectStreak >= 12;
        break;
      case 'daily_1':
        unlocked = completedDailyCount >= 1;
        break;
      case 'daily_3':
        unlocked = state.progress.bestDailyStreak >= 3;
        break;
      case 'daily_7':
        unlocked = state.progress.bestDailyStreak >= 7;
        break;
      case 'scholar_50':
        unlocked = state.progress.totalCorrectAnswers >= 50;
        break;
      case 'xp_1000':
        unlocked = state.progress.xp >= 1000;
        break;
      default:
        break;
    }

    if (unlocked) {
      newlyUnlocked.push(def.id);
    }
  }

  return newlyUnlocked;
}

export function finalizeGameSession(
  prevState: AppDatabaseState,
  finishedSession: GameSession,
  achievementDefinitions: AchievementDefinition[]
): {
  nextState: AppDatabaseState;
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  newlyUnlockedAchievementIds: string[];
} {
  const completedSession: GameSession = {
    ...finishedSession,
    status: 'completed',
    completedAt: new Date().toISOString(),
  };

  // Prevent double-reward if session ID already finalized
  if (prevState.sessions.some((s) => s.id === completedSession.id && s.status === 'completed')) {
    return {
      nextState: prevState,
      xpEarned: 0,
      coinsEarned: 0,
      starsEarned: 0,
      newlyUnlockedAchievementIds: [],
    };
  }

  const totalQuestions = completedSession.questionIds.length;
  const correctCount = completedSession.answers.filter((a) => a.isCorrect).length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const starsEarned = calculateStars(correctCount, totalQuestions);

  let currentStreak = prevState.progress.currentCorrectStreak;
  let bestStreak = prevState.progress.bestCorrectStreak;
  for (const ans of completedSession.answers) {
    if (ans.isCorrect) {
      currentStreak += 1;
      if (currentStreak > bestStreak) bestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  let xpEarned = correctCount * REWARD_RULES.xpPerCorrectDefault;
  let coinsEarned = correctCount * REWARD_RULES.coinsPerCorrect;

  const nextLevelProgress = { ...prevState.progress.levelProgress };
  const nextDailyChallenges = { ...prevState.dailyChallenges };
  let dailyStreak = prevState.progress.dailyStreak;
  let bestDailyStreak = prevState.progress.bestDailyStreak;
  let lastDailyCompletedDate = prevState.progress.lastDailyCompletedDate;

  if (completedSession.mode === 'level' && completedSession.levelId) {
    const existing = nextLevelProgress[completedSession.levelId];
    const isFirstTimePassing = (!existing || !existing.completed) && starsEarned >= 1;
    const improvedStars = Math.max(0, starsEarned - (existing?.stars ?? 0));

    if (starsEarned >= 1) {
      xpEarned += isFirstTimePassing ? REWARD_RULES.xpLevelCompletionBonus : 15;
      if (accuracy === 100) {
        xpEarned += REWARD_RULES.xpPerfectBonus;
      }
      coinsEarned += improvedStars * REWARD_RULES.coinsPerStar;
    }

    nextLevelProgress[completedSession.levelId] = {
      levelId: completedSession.levelId,
      completed: Boolean(existing?.completed || starsEarned >= 1),
      stars: Math.max(existing?.stars ?? 0, starsEarned),
      bestScore: Math.max(existing?.bestScore ?? 0, completedSession.score),
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
      attempts: (existing?.attempts ?? 0) + 1,
      lastPlayedAt: completedSession.completedAt!,
    };
  } else if (completedSession.mode === 'daily' && completedSession.dailyDate) {
    const dateKey = completedSession.dailyDate;
    const existingDaily = nextDailyChallenges[dateKey];
    const alreadyClaimed = Boolean(existingDaily?.rewardClaimed);

    if (!alreadyClaimed) {
      const yesterdayKey = getPreviousDateKey(dateKey);
      if (lastDailyCompletedDate === yesterdayKey) {
        dailyStreak += 1;
      } else if (lastDailyCompletedDate !== dateKey) {
        dailyStreak = 1;
      }
      if (dailyStreak > bestDailyStreak) {
        bestDailyStreak = dailyStreak;
      }
      lastDailyCompletedDate = dateKey;

      const streakBonus = Math.min(
        (dailyStreak - 1) * REWARD_RULES.dailyChallengeStreakBonusPerDay,
        REWARD_RULES.maxStreakBonusCap
      );
      coinsEarned += REWARD_RULES.dailyChallengeBaseCoins + streakBonus;
      xpEarned += REWARD_RULES.xpLevelCompletionBonus + 20;
    }

    const record: DailyChallengeRecord = {
      date: dateKey,
      completed: true,
      score: Math.max(existingDaily?.score ?? 0, completedSession.score),
      correctCount: Math.max(existingDaily?.correctCount ?? 0, correctCount),
      totalQuestions,
      elapsedSeconds: completedSession.elapsedSeconds,
      rewardClaimed: true,
      completedAt: completedSession.completedAt!,
    };
    nextDailyChallenges[dateKey] = record;
  }

  const intermediateState: AppDatabaseState = {
    ...prevState,
    progress: {
      ...prevState.progress,
      xp: prevState.progress.xp + xpEarned,
      coins: prevState.progress.coins + coinsEarned,
      totalCorrectAnswers: prevState.progress.totalCorrectAnswers + correctCount,
      totalAnswered: prevState.progress.totalAnswered + completedSession.answers.length,
      currentCorrectStreak: currentStreak,
      bestCorrectStreak: bestStreak,
      dailyStreak,
      bestDailyStreak,
      lastDailyCompletedDate,
      levelProgress: nextLevelProgress,
    },
    sessions: [...prevState.sessions, completedSession],
    activeSession: null,
    dailyChallenges: nextDailyChallenges,
  };

  const newlyUnlocked = evaluateAchievements(
    intermediateState,
    achievementDefinitions,
    accuracy
  );

  let achievementXp = 0;
  let achievementCoins = 0;
  const nowIso = new Date().toISOString();
  const newAchievementRecords = newlyUnlocked.map((id) => {
    const def = achievementDefinitions.find((d) => d.id === id);
    if (def) {
      achievementXp += def.xpReward;
      achievementCoins += def.coinsReward;
    }
    return { achievementId: id, unlockedAt: nowIso };
  });

  const finalState: AppDatabaseState = {
    ...intermediateState,
    progress: {
      ...intermediateState.progress,
      xp: intermediateState.progress.xp + achievementXp,
      coins: intermediateState.progress.coins + achievementCoins,
    },
    achievements: [...intermediateState.achievements, ...newAchievementRecords],
  };

  return {
    nextState: finalState,
    xpEarned: xpEarned + achievementXp,
    coinsEarned: coinsEarned + achievementCoins,
    starsEarned,
    newlyUnlockedAchievementIds: newlyUnlocked,
  };
}
