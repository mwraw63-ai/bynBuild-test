import React from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Coins,
  Flame,
  Play,
  Settings,
  Star,
  User,
} from 'lucide-react';
import { APP_BRAND } from '../../core/config/brand';
import { getLocalDateKey, getUserLevelInfo, isLevelUnlocked } from '../../core/engine/gameEngine';
import { ACHIEVEMENTS } from '../../data/achievementsData';
import { CATEGORIES, LEVELS } from '../../data/categoriesAndLevels';
import { AppDatabaseState, Level } from '../../shared/models/types';
import { BrandLogo } from '../../shared/widgets/BrandLogo';
import { IconByName } from '../../shared/widgets/IconByName';

interface HomeScreenProps {
  db: AppDatabaseState;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenCategories: () => void;
  onOpenCategoryLevels: (categoryId: string) => void;
  onStartDailyChallenge: () => void;
  onStartLevel: (level: Level) => void;
  onResumeActiveSession: () => void;
  onOpenAchievements: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  db,
  onOpenProfile,
  onOpenSettings,
  onOpenCategories,
  onOpenCategoryLevels,
  onStartDailyChallenge,
  onStartLevel,
  onResumeActiveSession,
  onOpenAchievements,
}) => {
  const levelInfo = getUserLevelInfo(db.progress.xp);
  const todayKey = getLocalDateKey();
  const todayDaily = db.dailyChallenges[todayKey];

  const featuredLevels = LEVELS.filter((l) => l.isFeatured).slice(0, 4);
  const unlockedAchievementIds = new Set(db.achievements.map((a) => a.achievementId));
  const recentAchievements = db.achievements
    .slice(-3)
    .reverse()
    .map((rec) => ACHIEVEMENTS.find((a) => a.id === rec.achievementId))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const nextToUnlock = ACHIEVEMENTS.filter((a) => !unlockedAchievementIds.has(a.id)).slice(0, 2);

  const completedLevelsCount = Object.values(db.progress.levelProgress).filter(
    (lp) => lp.completed
  ).length;
  const totalStars = Object.values(db.progress.levelProgress).reduce(
    (sum, lp) => sum + lp.stars,
    0
  );

  const activeSessionLevel =
    db.activeSession?.mode === 'level' && db.activeSession.levelId
      ? LEVELS.find((l) => l.id === db.activeSession?.levelId)
      : null;

  return (
    <div className="space-y-6 pb-28">
      {/* Top Bar — Clean 3-zone header */}
      <header className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo size={38} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-[#F3F7F7] leading-tight truncate">
              {APP_BRAND.name}
            </h1>
            <p className="text-xs text-[#A8BEC1] truncate">مرحباً، {db.user.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="الملف الشخصي"
            className="min-h-[44px] min-w-[44px] px-3 rounded-full glass-surface-subtle flex items-center gap-2 text-sm text-[#F3F7F7] hover:border-[#35C7D0]/50 transition-colors cursor-pointer"
          >
            <User size={18} className="text-[#35C7D0]" />
            <span className="hidden sm:inline text-xs font-semibold">الملف الشخصي</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الإعدادات"
            className="min-h-[44px] min-w-[44px] rounded-full glass-surface-subtle flex items-center justify-center text-[#A8BEC1] hover:text-[#F3F7F7] hover:border-[#35C7D0]/50 transition-colors cursor-pointer"
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Hero Row: Daily Challenge (Dominant Focal Anchor) + Player Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Challenge Primary Card */}
        <section className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs text-[#A8BEC1]">
              <span className="font-semibold text-[#35C7D0]">تحدي اليوم</span>
              <span className="tabular-nums">{todayKey}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F3F7F7] leading-snug">
              {todayDaily?.completed
                ? 'أتممت تحدي اليوم بنجاح'
                : 'سبعة أسئلة متجددة لاختبار ذكائك اليوم'}
            </h2>
            <p className="text-sm sm:text-base text-[#A8BEC1] leading-relaxed max-w-xl">
              {todayDaily?.completed
                ? `حققت ${todayDaily.correctCount} من ${todayDaily.totalQuestions} إجابات صحيحة وحافظت على سلسلة التزامك.`
                : 'تحدٍّ يومي متنوّع بين المنطق والثقافة والعلوم يرفع سلسلة التزامك ويمنحك عملات ونقاط خبرة مضاعفة.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="flex items-center gap-4 text-sm text-[#A8BEC1] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Flame size={16} className="text-[#F2B85B]" />
                <span>سلسلة {db.progress.dailyStreak} أيام</span>
              </span>
              <span aria-hidden="true" className="text-[#71888C]">·</span>
              <span>
                {todayDaily?.completed ? `النتيجة ${todayDaily.score}` : '7 أسئلة متجددة'}
              </span>
            </div>

            <button
              type="button"
              onClick={onStartDailyChallenge}
              className={`min-h-[46px] px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                todayDaily?.completed
                  ? 'glass-surface-subtle text-[#F3F7F7] hover:border-[#35C7D0]/50'
                  : 'bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] shadow-lg shadow-[#16A6B5]/20'
              }`}
            >
              <CalendarCheck size={18} />
              <span>{todayDaily?.completed ? 'إعادة التدريب' : 'ابدأ تحدي اليوم'}</span>
            </button>
          </div>
        </section>

        {/* Player Level & Progress Summary */}
        <section className="lg:col-span-5 glass-surface rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#71888C]">المستوى الحالي</p>
              <h2 className="text-xl font-extrabold text-[#F3F7F7] mt-0.5">
                المستوى {levelInfo.level} — {levelInfo.title}
              </h2>
            </div>
            <div className="text-left tabular-nums">
              <span className="text-lg font-extrabold text-[#35C7D0]">{db.progress.xp}</span>
              <span className="block text-[11px] text-[#71888C]">نقطة خبرة</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#A8BEC1] tabular-nums">
              <span>التقدّم للمستوى التالي</span>
              <span>
                {levelInfo.currentLevelXp} / {levelInfo.xpRequiredForNext} XP
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#010E11]/70 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#35C7D0] to-[#16A6B5] transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10 text-center tabular-nums">
            <div>
              <div className="inline-flex items-center justify-center gap-1 text-base font-bold text-[#F2B85B]">
                <Coins size={16} />
                <span>{db.progress.coins}</span>
              </div>
              <p className="text-xs text-[#71888C]">العملات</p>
            </div>
            <div>
              <div className="inline-flex items-center justify-center gap-1 text-base font-bold text-[#F3F7F7]">
                <Star size={16} className="text-[#35C7D0]" />
                <span>{totalStars}</span>
              </div>
              <p className="text-xs text-[#71888C]">النجوم</p>
            </div>
            <div>
              <div className="text-base font-bold text-[#39C99A]">
                {completedLevelsCount} / {LEVELS.length}
              </div>
              <p className="text-xs text-[#71888C]">مراحل مكتملة</p>
            </div>
          </div>
        </section>
      </div>

      {/* Continue Playing Banner (Only shown if active session exists) */}
      {db.activeSession && db.activeSession.status !== 'completed' && (
        <section className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border-[#35C7D0]/30">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#35C7D0]">جلسة قيد التقدّم</p>
            <h3 className="text-base sm:text-lg font-bold text-[#F3F7F7]">
              {db.activeSession.mode === 'daily'
                ? 'متابعة التحدي اليومي'
                : `متابعة: ${activeSessionLevel?.title ?? 'مرحلة سابقة'}`}
            </h3>
            <p className="text-xs text-[#A8BEC1] tabular-nums">
              السؤال {Math.min(db.activeSession.currentIndex + 1, db.activeSession.questionIds.length)} من{' '}
              {db.activeSession.questionIds.length} · النقاط الحالية {db.activeSession.score}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeActiveSession}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#39C99A] hover:bg-[#35C7D0] text-[#010E11] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play size={16} />
            <span>استئناف اللعب</span>
          </button>
        </section>
      )}

      {/* Categories Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#F3F7F7]">التصنيفات المعرفية</h2>
            <p className="text-xs text-[#71888C]">اختر مجالاً للاستكشاف والتحدي</p>
          </div>
          <button
            type="button"
            onClick={onOpenCategories}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#35C7D0] hover:text-[#F3F7F7] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>كل التصنيفات (10)</span>
            <ArrowLeft size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.slice(0, 5).map((cat) => {
            const catLevels = LEVELS.filter((l) => l.categoryId === cat.id);
            const doneCount = catLevels.filter(
              (l) => db.progress.levelProgress[l.id]?.completed
            ).length;
            const pct = catLevels.length ? Math.round((doneCount / catLevels.length) * 100) : 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenCategoryLevels(cat.id)}
                className="glass-surface-subtle hover:border-[#35C7D0]/45 rounded-2xl p-4 text-right flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#16A6B5]/15 border border-[#35C7D0]/25 flex items-center justify-center text-[#35C7D0]">
                  <IconByName name={cat.iconName} size={20} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#F3F7F7] truncate">{cat.title}</h3>
                  <p className="text-xs text-[#71888C] tabular-nums">
                    {catLevels.length} مراحل · {pct}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Levels + Recent Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-[#F3F7F7]">مراحل مميزة</h2>
            <span className="text-xs text-[#71888C]">ابدأ مباشرة</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {featuredLevels.map((lvl) => {
              const cat = CATEGORIES.find((c) => c.id === lvl.categoryId);
              const unlocked = isLevelUnlocked(lvl, db.progress);
              const lp = db.progress.levelProgress[lvl.id];

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onStartLevel(lvl)}
                  className="glass-surface-subtle hover:border-[#35C7D0]/45 disabled:opacity-50 rounded-2xl p-4 text-right flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-[#35C7D0]">
                      {cat?.title} · {lvl.difficulty}
                    </p>
                    <h3 className="text-sm font-bold text-[#F3F7F7] truncate">{lvl.title}</h3>
                    <p className="text-xs text-[#71888C] truncate">{lvl.subtitle}</p>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <div className="flex items-center gap-0.5 text-[#F2B85B]">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={14}
                          fill={(lp?.stars ?? 0) >= s ? '#F2B85B' : 'transparent'}
                          className={(lp?.stars ?? 0) >= s ? 'text-[#F2B85B]' : 'text-[#71888C]/50'}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#A8BEC1]">
                      {lp?.completed ? 'إعادة' : 'ابدأ'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Achievements */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-[#F3F7F7]">آخر الإنجازات</h2>
            <button
              type="button"
              onClick={onOpenAchievements}
              className="min-h-[44px] px-2 text-xs font-semibold text-[#35C7D0] hover:text-[#F3F7F7] cursor-pointer"
            >
              عرض الكل
            </button>
          </div>

          <div className="glass-surface-subtle rounded-2xl divide-y divide-white/10">
            {(recentAchievements.length > 0 ? recentAchievements : nextToUnlock).map((ach) => {
              const isUnlocked = unlockedAchievementIds.has(ach.id);
              return (
                <div key={ach.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isUnlocked
                          ? 'bg-[#39C99A]/15 text-[#39C99A] border border-[#39C99A]/30'
                          : 'bg-white/5 text-[#71888C] border border-white/10'
                      }`}
                    >
                      <IconByName name={ach.iconName} size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F3F7F7] truncate">{ach.title}</h3>
                      <p className="text-xs text-[#A8BEC1] truncate">{ach.description}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-medium shrink-0 ${
                      isUnlocked ? 'text-[#39C99A]' : 'text-[#71888C]'
                    }`}
                  >
                    {isUnlocked ? 'مكتمل' : 'هدف قادم'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Quiet Developer Signature Footer */}
      <footer className="pt-4 text-center">
        <p className="text-xs text-[#71888C]" dir="ltr">
          {APP_BRAND.developerSignature}
        </p>
      </footer>
    </div>
  );
};
