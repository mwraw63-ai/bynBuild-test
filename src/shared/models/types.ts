export type DifficultyTier =
  | 'مبتدئ'
  | 'سهل'
  | 'متوسط'
  | 'متقدم'
  | 'صعب'
  | 'خبير'
  | 'أسطوري';

export const DIFFICULTY_ORDER: DifficultyTier[] = [
  'مبتدئ',
  'سهل',
  'متوسط',
  'متقدم',
  'صعب',
  'خبير',
  'أسطوري',
];

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'riddle'
  | 'logical_reasoning'
  | 'image_based'
  | 'timed';

export type VisualDiagramId =
  | 'geometric_triangles'
  | 'number_pyramid'
  | 'compass_directions'
  | 'solar_orbit'
  | 'circuit_logic'
  | 'gear_rotation'
  | 'arabesque_symmetry'
  | 'balance_scale';

export interface Category {
  id: string;
  title: string;
  description: string;
  iconName: string;
  difficultyLabel: string;
  accentTone: string;
}

export interface Level {
  id: string;
  categoryId: string;
  orderIndex: number;
  title: string;
  subtitle: string;
  difficulty: DifficultyTier;
  recommendedSecondsPerQuestion: number;
  requiredPreviousLevelId?: string;
  minStarsToPass: number;
  isFeatured?: boolean;
}

export interface Question {
  id: string;
  categoryId: string;
  levelId?: string;
  difficulty: DifficultyTier;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedAliases?: string[];
  explanation: string;
  hintText: string;
  points: number;
  timeLimitSeconds: number;
  visualDiagramId?: VisualDiagramId;
  source?: string;
}

export interface SessionAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  timeSpentSeconds: number;
  pointsEarned: number;
  answeredAt: string;
}

export interface GameSession {
  id: string;
  mode: 'level' | 'daily';
  levelId?: string;
  categoryId?: string;
  dailyDate?: string;
  questionIds: string[];
  currentIndex: number;
  answers: SessionAnswer[];
  eliminatedOptionIndices: Record<string, number[]>;
  revealedHints: string[];
  score: number;
  startedAt: string;
  completedAt?: string;
  elapsedSeconds: number;
  status: 'in_progress' | 'paused' | 'completed' | 'abandoned';
}

export interface LevelProgressRecord {
  levelId: string;
  completed: boolean;
  stars: number; // 0..3
  bestScore: number;
  bestAccuracy: number;
  attempts: number;
  lastPlayedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  createdAt: string;
}

export interface UserProgress {
  xp: number;
  coins: number;
  totalCorrectAnswers: number;
  totalAnswered: number;
  currentCorrectStreak: number;
  bestCorrectStreak: number;
  dailyStreak: number;
  bestDailyStreak: number;
  lastDailyCompletedDate?: string;
  levelProgress: Record<string, LevelProgressRecord>;
}

export type AchievementRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rarity: AchievementRarity;
  xpReward: number;
  coinsReward: number;
  iconName: string;
  targetValue: number;
}

export interface UserAchievementRecord {
  achievementId: string;
  unlockedAt: string;
}

export interface DailyChallengeRecord {
  date: string; // YYYY-MM-DD local
  completed: boolean;
  score: number;
  correctCount: number;
  totalQuestions: number;
  elapsedSeconds: number;
  rewardClaimed: boolean;
  completedAt: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0..1
  vibrationEnabled: boolean;
  reduceMotion: boolean;
  timerEnabled: boolean;
  fontScale: 'sm' | 'md' | 'lg';
  notificationsEnabled: boolean;
  hasSeenIntro: boolean;
  hasCompletedOnboarding: boolean;
}

export interface AppDatabaseState {
  schemaVersion: number;
  user: UserProfile;
  progress: UserProgress;
  sessions: GameSession[];
  activeSession: GameSession | null;
  achievements: UserAchievementRecord[];
  dailyChallenges: Record<string, DailyChallengeRecord>;
  settings: AppSettings;
}

export type PrimaryTab = 'home' | 'levels' | 'calendar' | 'achievements';

export type ActiveRoute =
  | { name: 'intro' }
  | { name: 'onboarding' }
  | { name: 'tab'; tab: PrimaryTab }
  | { name: 'categories' }
  | { name: 'levels'; categoryId?: string }
  | { name: 'quiz'; mode: 'level' | 'daily'; levelId?: string; resume?: boolean }
  | { name: 'results'; sessionId: string; newlyUnlockedAchievementIds: string[]; xpEarned: number; coinsEarned: number; starsEarned: number }
  | { name: 'profile' }
  | { name: 'settings' };
