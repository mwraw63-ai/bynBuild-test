import { AchievementDefinition, AppDatabaseState } from '../shared/models/types';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_correct',
    title: 'الشرارة الأولى',
    description: 'أجب عن أول سؤال إجابة صحيحة.',
    rarity: 'Common',
    xpReward: 25,
    coinsReward: 15,
    iconName: 'Sparkles',
    targetValue: 1,
  },
  {
    id: 'first_level',
    title: 'اجتياز البوابة',
    description: 'أكمل أول مرحلة بنجاح في أي تصنيف.',
    rarity: 'Common',
    xpReward: 40,
    coinsReward: 25,
    iconName: 'CheckCircle2',
    targetValue: 1,
  },
  {
    id: 'daily_1',
    title: 'موعد مع المعرفة',
    description: 'أكمل أول تحدٍّ يومي بنجاح.',
    rarity: 'Common',
    xpReward: 45,
    coinsReward: 30,
    iconName: 'CalendarCheck',
    targetValue: 1,
  },
  {
    id: 'streak_5',
    title: 'تركيز متواصل',
    description: 'حقّق 5 إجابات صحيحة متتالية دون خطأ.',
    rarity: 'Rare',
    xpReward: 60,
    coinsReward: 40,
    iconName: 'Flame',
    targetValue: 5,
  },
  {
    id: 'five_levels',
    title: 'مستكشف المسارات',
    description: 'أكمل 5 مراحل مختلفة عبر التصنيفات.',
    rarity: 'Rare',
    xpReward: 90,
    coinsReward: 60,
    iconName: 'Compass',
    targetValue: 5,
  },
  {
    id: 'perfect_score',
    title: 'إتقان كامل',
    description: 'أنهِ مرحلة بدقة 100% دون أي إجابة خاطئة.',
    rarity: 'Rare',
    xpReward: 100,
    coinsReward: 70,
    iconName: 'Award',
    targetValue: 100,
  },
  {
    id: 'daily_3',
    title: 'التزام ثلاثة أيام',
    description: 'أكمل التحدي اليومي 3 أيام متتالية.',
    rarity: 'Epic',
    xpReward: 140,
    coinsReward: 90,
    iconName: 'Zap',
    targetValue: 3,
  },
  {
    id: 'ten_levels',
    title: 'سيد المراحل',
    description: 'أكمل 10 مراحل مختلفة بنجاح.',
    rarity: 'Epic',
    xpReward: 180,
    coinsReward: 120,
    iconName: 'Layers',
    targetValue: 10,
  },
  {
    id: 'scholar_50',
    title: 'حافظ المعارف',
    description: 'اجمع 50 إجابة صحيحة في رصيدك الإجمالي.',
    rarity: 'Epic',
    xpReward: 200,
    coinsReward: 130,
    iconName: 'BookMarked',
    targetValue: 50,
  },
  {
    id: 'streak_12',
    title: 'حدس لا يخطئ',
    description: 'سلسلة من 12 إجابة صحيحة متتالية.',
    rarity: 'Legendary',
    xpReward: 260,
    coinsReward: 180,
    iconName: 'Crown',
    targetValue: 12,
  },
  {
    id: 'daily_7',
    title: 'أسبوع الانضباط',
    description: 'أكمل التحدي اليومي 7 أيام متتالية.',
    rarity: 'Legendary',
    xpReward: 320,
    coinsReward: 250,
    iconName: 'Trophy',
    targetValue: 7,
  },
  {
    id: 'xp_1000',
    title: 'نجم المِدار',
    description: 'تجاوز حاجز 1000 نقطة خبرة (XP).',
    rarity: 'Legendary',
    xpReward: 350,
    coinsReward: 250,
    iconName: 'Star',
    targetValue: 1000,
  },
];

export interface WeeklyGoalProgress {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
}

export function computeWeeklyGoals(state: AppDatabaseState): WeeklyGoalProgress[] {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentSessions = state.sessions.filter(
    (s) => s.completedAt && new Date(s.completedAt) >= sevenDaysAgo
  );

  const recentCorrect = recentSessions.reduce(
    (sum, s) => sum + s.answers.filter((a) => a.isCorrect).length,
    0
  );

  const recentDailyCount = Object.values(state.dailyChallenges).filter(
    (d) => d.completed && new Date(d.completedAt) >= sevenDaysAgo
  ).length;

  const uniqueCompletedLevels = new Set(
    recentSessions.filter((s) => s.mode === 'level' && s.levelId).map((s) => s.levelId!)
  ).size;

  return [
    {
      id: 'weekly_answers',
      title: 'إجابات الأسبوع الصحيحة',
      description: 'أجب بشكل صحيح خلال آخر 7 أيام',
      current: Math.min(recentCorrect, 25),
      target: 25,
      unit: 'إجابة',
    },
    {
      id: 'weekly_levels',
      title: 'استكشاف المراحل',
      description: 'العب مراحل متنوعة هذا الأسبوع',
      current: Math.min(uniqueCompletedLevels, 4),
      target: 4,
      unit: 'مراحل',
    },
    {
      id: 'weekly_daily',
      title: 'التحديات اليومية الأسبوعية',
      description: 'حافظ على وتيرة التحدي اليومي',
      current: Math.min(recentDailyCount, 5),
      target: 5,
      unit: 'تحديات',
    },
  ];
}
