import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Home,
  ListChecks,
  RotateCcw,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import { isLevelUnlocked } from '../../core/engine/gameEngine';
import { ACHIEVEMENTS } from '../../data/achievementsData';
import { LEVELS } from '../../data/categoriesAndLevels';
import { getQuestionById } from '../../data/questionsBank';
import { AppDatabaseState, GameSession, Level } from '../../shared/models/types';
import { IconByName } from '../../shared/widgets/IconByName';

interface ResultsScreenProps {
  db: AppDatabaseState;
  session: GameSession;
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  newlyUnlockedAchievementIds: string[];
  onRetry: () => void;
  onNextLevel: (nextLevel: Level) => void;
  onGoHome: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  db,
  session,
  xpEarned,
  coinsEarned,
  starsEarned,
  newlyUnlockedAchievementIds,
  onRetry,
  onNextLevel,
  onGoHome,
}) => {
  const [showReview, setShowReview] = useState(false);

  const totalCount = session.questionIds.length;
  const correctCount = session.answers.filter((a) => a.isCorrect).length;
  const wrongCount = totalCount - correctCount;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const currentLevel = session.levelId
    ? LEVELS.find((l) => l.id === session.levelId)
    : undefined;

  const nextLevel = currentLevel
    ? LEVELS.find(
        (l) =>
          l.categoryId === currentLevel.categoryId &&
          l.orderIndex === currentLevel.orderIndex + 1
      )
    : undefined;

  const canPlayNext = Boolean(nextLevel && isLevelUnlocked(nextLevel, db.progress));

  const unlockedDefs = newlyUnlockedAchievementIds
    .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-16">
      {/* Main Result Card */}
      <section className="glass-surface rounded-3xl p-6 sm:p-8 text-center space-y-6">
        {/* Stars */}
        <div className="flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              size={s === 2 ? 42 : 34}
              fill={starsEarned >= s ? '#F2B85B' : 'transparent'}
              className={
                starsEarned >= s
                  ? 'text-[#F2B85B] drop-shadow-[0_0_12px_rgba(242,184,91,0.45)]'
                  : 'text-[#71888C]/35'
              }
            />
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#35C7D0]">
            {session.mode === 'daily'
              ? 'ملخص التحدي اليومي'
              : currentLevel?.title ?? 'نتيجة المرحلة'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F3F7F7]">
            {accuracy >= 90
              ? 'أداء استثنائي'
              : accuracy >= 70
              ? 'نتيجة ممتازة'
              : accuracy >= 50
              ? 'اجتياز جيد'
              : 'فرصة رائعة للتحسن'}
          </h1>
          <p className="text-sm text-[#A8BEC1] tabular-nums">
            نسبة الدقة {accuracy}% · الوقت المستغرق {session.elapsedSeconds} ثانية
          </p>
        </div>

        {/* Quantitative Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 tabular-nums">
          <div className="glass-surface-subtle rounded-2xl p-3">
            <p className="text-lg font-extrabold text-[#39C99A]">{correctCount}</p>
            <p className="text-xs text-[#71888C]">صحيحة</p>
          </div>
          <div className="glass-surface-subtle rounded-2xl p-3">
            <p className="text-lg font-extrabold text-[#F16F75]">{wrongCount}</p>
            <p className="text-xs text-[#71888C]">خاطئة / متخطاة</p>
          </div>
          <div className="glass-surface-subtle rounded-2xl p-3">
            <p className="text-lg font-extrabold text-[#35C7D0]">+{xpEarned}</p>
            <p className="text-xs text-[#71888C]">نقاط خبرة</p>
          </div>
          <div className="glass-surface-subtle rounded-2xl p-3">
            <p className="text-lg font-extrabold text-[#F2B85B] inline-flex items-center justify-center gap-1">
              <Coins size={15} />
              <span>+{coinsEarned}</span>
            </p>
            <p className="text-xs text-[#71888C]">عملات</p>
          </div>
        </div>

        {/* Score summary */}
        <div className="text-sm text-[#A8BEC1] tabular-nums">
          إجمالي نقاط الجولة: <strong className="text-[#F3F7F7]">{session.score}</strong>
        </div>
      </section>

      {/* Newly Unlocked Achievements */}
      {unlockedDefs.length > 0 && (
        <section className="glass-surface rounded-2xl p-5 space-y-3 border-[#39C99A]/35">
          <div className="flex items-center gap-2 text-sm font-bold text-[#39C99A]">
            <Trophy size={18} />
            <span>إنجازات جديدة مكتسبة</span>
          </div>
          <div className="space-y-2.5">
            {unlockedDefs.map((ach) => (
              <div
                key={ach.id}
                className="glass-surface-subtle rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#39C99A]/15 text-[#39C99A] flex items-center justify-center">
                    <IconByName name={ach.iconName} size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#F3F7F7]">{ach.title}</p>
                    <p className="text-xs text-[#A8BEC1]">{ach.description}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#F2B85B] tabular-nums shrink-0">
                  +{ach.xpReward} XP
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {canPlayNext && nextLevel && (
          <button
            type="button"
            onClick={() => onNextLevel(nextLevel)}
            className="sm:col-span-2 min-h-[52px] rounded-2xl bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>المرحلة التالية: {nextLevel.title}</span>
            <ArrowLeft size={18} />
          </button>
        )}

        <button
          type="button"
          onClick={onRetry}
          className="min-h-[48px] rounded-2xl glass-surface hover:border-[#35C7D0]/50 text-[#F3F7F7] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={17} />
          <span>إعادة المحاولة</span>
        </button>

        <button
          type="button"
          onClick={() => setShowReview((v) => !v)}
          className="min-h-[48px] rounded-2xl glass-surface hover:border-[#35C7D0]/50 text-[#F3F7F7] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ListChecks size={17} />
          <span>{showReview ? 'إخفاء المراجعة' : 'مراجعة الإجابات'}</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="sm:col-span-2 min-h-[48px] rounded-2xl glass-surface-subtle hover:border-white/25 text-[#A8BEC1] hover:text-[#F3F7F7] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home size={17} />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      {/* Review Answers Drawer */}
      {showReview && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-bold text-[#F3F7F7]">مراجعة تفاصيل الأسئلة</h2>
          {session.questionIds.map((qId, index) => {
            const q = getQuestionById(qId);
            const ans = session.answers.find((a) => a.questionId === qId);
            if (!q) return null;

            return (
              <div key={qId} className="glass-surface-subtle rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-[#F3F7F7]">
                    {index + 1}. {q.prompt}
                  </p>
                  {ans?.isCorrect ? (
                    <CheckCircle2 size={18} className="text-[#39C99A] shrink-0" />
                  ) : (
                    <XCircle size={18} className="text-[#F16F75] shrink-0" />
                  )}
                </div>

                <div className="text-xs space-y-1">
                  <p className="text-[#A8BEC1]">
                    إجابتك:{' '}
                    <span className={ans?.isCorrect ? 'text-[#39C99A]' : 'text-[#F16F75]'}>
                      {ans?.isSkipped
                        ? 'تم التخطي'
                        : ans?.selectedAnswer || 'انتهى الوقت'}
                    </span>
                  </p>
                  {!ans?.isCorrect && (
                    <p className="text-[#39C99A]">الإجابة الصحيحة: {q.correctAnswer}</p>
                  )}
                  <p className="text-[#71888C] leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
