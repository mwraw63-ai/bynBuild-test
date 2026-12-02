import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  HelpCircle,
  Lightbulb,
  LogOut,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../../core/audio/soundEngine';
import { REWARD_RULES } from '../../core/config/brand';
import { submitAnswerToSession } from '../../core/engine/gameEngine';
import { LEVELS } from '../../data/categoriesAndLevels';
import { getQuestionById } from '../../data/questionsBank';
import { AppDatabaseState, GameSession, Question } from '../../shared/models/types';
import { QuestionVisualDiagram } from '../../shared/widgets/QuestionVisualDiagram';

interface QuizGameplayScreenProps {
  db: AppDatabaseState;
  session: GameSession;
  onUpdateSession: (updated: GameSession, coinsSpent?: number) => void;
  onCompleteSession: (completedSession: GameSession) => void;
  onSafeExit: (pausedSession: GameSession) => void;
}

const ARABIC_OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];

const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  multiple_choice: 'اختيار من متعدد',
  true_false: 'صح أو خطأ',
  fill_blank: 'أكمل الفراغ',
  riddle: 'لغز ذكي',
  logical_reasoning: 'استدلال منطقي',
  image_based: 'سؤال بصري',
  timed: 'تحدي سرعة',
};

export const QuizGameplayScreen: React.FC<QuizGameplayScreenProps> = ({
  db,
  session,
  onUpdateSession,
  onCompleteSession,
  onSafeExit,
}) => {
  const currentQuestion = useMemo(() => {
    const qId = session.questionIds[session.currentIndex];
    return qId ? getQuestionById(qId) : undefined;
  }, [session.questionIds, session.currentIndex]);

  const levelMeta = session.levelId
    ? LEVELS.find((l) => l.id === session.levelId)
    : undefined;

  const [selectedOption, setSelectedOption] = useState<string>('');
  const [fillInput, setFillInput] = useState<string>('');
  const [isPaused, setIsPaused] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [phase, setPhase] = useState<'answering' | 'feedback'>('answering');
  const [feedbackData, setFeedbackData] = useState<{
    isCorrect: boolean;
    isSkipped: boolean;
    isTimedOut: boolean;
    pointsEarned: number;
  } | null>(null);

  const timerEnabled = db.settings.timerEnabled;
  const maxTime = currentQuestion?.timeLimitSeconds ?? 25;
  const [timeLeft, setTimeLeft] = useState<number>(maxTime);
  const questionStartRef = useRef<number>(Date.now());
  const submittingLockRef = useRef<boolean>(false);

  // Sync if currentQuestion already answered (e.g. session recovery edge case)
  useEffect(() => {
    if (!currentQuestion) return;
    submittingLockRef.current = false;
    setSelectedOption('');
    setFillInput('');
    setTimeLeft(currentQuestion.timeLimitSeconds);
    questionStartRef.current = Date.now();

    const existingAns = session.answers.find((a) => a.questionId === currentQuestion.id);
    if (existingAns) {
      setPhase('feedback');
      setFeedbackData({
        isCorrect: existingAns.isCorrect,
        isSkipped: existingAns.isSkipped,
        isTimedOut: false,
        pointsEarned: existingAns.pointsEarned,
      });
    } else {
      setPhase('answering');
      setFeedbackData(null);
    }
  }, [currentQuestion?.id]);

  // Countdown timer
  useEffect(() => {
    if (!timerEnabled || phase !== 'answering' || isPaused || showExitConfirm || !currentQuestion) {
      return;
    }

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerEnabled, phase, isPaused, showExitConfirm, currentQuestion?.id]);

  // Trigger timeout submission when timer reaches 0
  useEffect(() => {
    if (timerEnabled && timeLeft === 0 && phase === 'answering' && currentQuestion && !submittingLockRef.current) {
      handleSubmitAnswer('', false, true);
    }
  }, [timeLeft, timerEnabled, phase, currentQuestion]);

  if (!currentQuestion) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6">
        <div className="glass-surface rounded-2xl p-6 text-center space-y-4 max-w-sm">
          <p className="text-sm text-[#A8BEC1]">تعذر تحميل بيانات السؤال.</p>
          <button
            type="button"
            onClick={() => onSafeExit({ ...session, status: 'paused' })}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#16A6B5] text-[#010E11] font-bold text-sm cursor-pointer"
          >
            العودة بأمان
          </button>
        </div>
      </div>
    );
  }

  const totalCount = session.questionIds.length;
  const progressPct = Math.round(((session.currentIndex + (phase === 'feedback' ? 1 : 0)) / totalCount) * 100);
  const eliminatedForThisQ = session.eliminatedOptionIndices[currentQuestion.id] ?? [];
  const isHintRevealed = session.revealedHints.includes(currentQuestion.id);

  const handleSubmitAnswer = (
    explicitAnswer?: string,
    isSkipped = false,
    isTimedOut = false
  ) => {
    if (submittingLockRef.current || phase === 'feedback') return;
    submittingLockRef.current = true;

    const rawAnswer =
      explicitAnswer !== undefined
        ? explicitAnswer
        : currentQuestion.type === 'fill_blank'
        ? fillInput
        : selectedOption;

    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - questionStartRef.current) / 1000)
    );

    const { updatedSession, answerRecord } = submitAnswerToSession(
      session,
      currentQuestion,
      rawAnswer,
      elapsedSec,
      isSkipped
    );

    if (answerRecord.isCorrect) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playError();
    }

    onUpdateSession(updatedSession);
    setFeedbackData({
      isCorrect: answerRecord.isCorrect,
      isSkipped,
      isTimedOut,
      pointsEarned: answerRecord.pointsEarned,
    });
    setPhase('feedback');
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (session.currentIndex + 1 >= totalCount) {
      onCompleteSession(session);
    } else {
      const nextSession: GameSession = {
        ...session,
        currentIndex: session.currentIndex + 1,
      };
      onUpdateSession(nextSession);
    }
  };

  const handleUseEliminate = () => {
    if (
      phase !== 'answering' ||
      !currentQuestion.options ||
      currentQuestion.options.length < 4 ||
      eliminatedForThisQ.length > 0 ||
      db.progress.coins < REWARD_RULES.hintEliminateCost
    ) {
      return;
    }

    soundEngine.playClick();
    const wrongIndices = currentQuestion.options
      .map((opt, idx) => (opt !== currentQuestion.correctAnswer ? idx : -1))
      .filter((idx) => idx !== -1);

    const toEliminate = wrongIndices.slice(0, 2);
    const updated: GameSession = {
      ...session,
      eliminatedOptionIndices: {
        ...session.eliminatedOptionIndices,
        [currentQuestion.id]: toEliminate,
      },
    };
    if (
      selectedOption &&
      toEliminate.some((idx) => currentQuestion.options?.[idx] === selectedOption)
    ) {
      setSelectedOption('');
    }
    onUpdateSession(updated, REWARD_RULES.hintEliminateCost);
  };

  const handleRevealHint = () => {
    if (
      phase !== 'answering' ||
      isHintRevealed ||
      db.progress.coins < REWARD_RULES.hintRevealCost
    ) {
      return;
    }
    soundEngine.playClick();
    const updated: GameSession = {
      ...session,
      revealedHints: [...session.revealedHints, currentQuestion.id],
    };
    onUpdateSession(updated, REWARD_RULES.hintRevealCost);
  };

  const canConfirm =
    phase === 'answering' &&
    (currentQuestion.type === 'fill_blank'
      ? fillInput.trim().length > 0
      : selectedOption.length > 0);

  return (
    <div className="min-h-dvh flex flex-col justify-between max-w-3xl mx-auto px-4 sm:px-6 py-5 gap-5">
      {/* Top HUD */}
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowExitConfirm(true);
            }}
            aria-label="خروج آمن"
            className="min-h-[44px] px-3.5 rounded-xl glass-surface-subtle text-xs font-semibold text-[#A8BEC1] hover:text-[#F3F7F7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={16} />
            <span>خروج</span>
          </button>

          <div className="text-center min-w-0">
            <p className="text-xs font-semibold text-[#35C7D0] truncate">
              {session.mode === 'daily' ? 'التحدي اليومي' : levelMeta?.title ?? 'مرحلة'}
            </p>
            <p className="text-xs text-[#A8BEC1] tabular-nums">
              السؤال {session.currentIndex + 1} من {totalCount}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {timerEnabled && (
              <div
                className={`min-h-[40px] px-3 rounded-xl glass-surface-subtle inline-flex items-center gap-1.5 text-xs font-bold tabular-nums ${
                  timeLeft <= 5 && phase === 'answering'
                    ? 'text-[#F16F75] border-[#F16F75]/40'
                    : 'text-[#F3F7F7]'
                }`}
              >
                <Clock size={14} />
                <span>{timeLeft}ث</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsPaused(true);
              }}
              aria-label="إيقاف مؤقت"
              className="min-h-[44px] min-w-[44px] rounded-xl glass-surface-subtle flex items-center justify-center text-[#A8BEC1] hover:text-[#F3F7F7] cursor-pointer"
            >
              <Pause size={17} />
            </button>
          </div>
        </div>

        {/* Progress Bar + Live Score & Coins */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#35C7D0] to-[#16A6B5] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[#A8BEC1] tabular-nums">
            <span>النقاط: {session.score}</span>
            <span className="inline-flex items-center gap-1 text-[#F2B85B]">
              <Coins size={13} />
              <span>{db.progress.coins} عملة</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Question Area */}
      <main className="flex-1 flex flex-col justify-center gap-5 py-2">
        <div className="glass-surface rounded-3xl p-5 sm:p-7 space-y-5">
          {/* Quiet Question Metadata */}
          <div className="flex items-center justify-between gap-3 text-xs text-[#A8BEC1]">
            <span className="text-[#35C7D0] font-semibold">
              {QUESTION_TYPE_LABELS[currentQuestion.type]}
            </span>
            <span className="tabular-nums">
              {currentQuestion.difficulty} · {currentQuestion.points} نقطة
            </span>
          </div>

          {/* Question Text */}
          <h2 className="text-lg sm:text-2xl font-bold text-[#F3F7F7] leading-relaxed">
            {currentQuestion.prompt}
          </h2>

          {/* Optional Visual Diagram */}
          {currentQuestion.visualDiagramId && (
            <QuestionVisualDiagram diagramId={currentQuestion.visualDiagramId} />
          )}

          {/* Hint Box if revealed */}
          {isHintRevealed && (
            <div className="rounded-2xl p-3.5 bg-[#F2B85B]/10 border border-[#F2B85B]/30 text-xs sm:text-sm text-[#F3F7F7] flex items-start gap-2.5">
              <Lightbulb size={18} className="text-[#F2B85B] shrink-0 mt-0.5" />
              <span>تلميح: {currentQuestion.hintText}</span>
            </div>
          )}

          {/* Answer Input Area */}
          {currentQuestion.type === 'fill_blank' ? (
            <div className="space-y-3">
              <label htmlFor="fill-answer" className="sr-only">
                أدخل إجابتك
              </label>
              <input
                id="fill-answer"
                type="text"
                disabled={phase === 'feedback'}
                value={fillInput}
                onChange={(e) => setFillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canConfirm) {
                    handleSubmitAnswer();
                  }
                }}
                placeholder="اكتب الإجابة هنا..."
                className="w-full min-h-[54px] px-4 rounded-2xl bg-[#010E11]/70 border border-white/15 text-base text-[#F3F7F7] placeholder:text-[#71888C] focus:outline-none focus:border-[#35C7D0] disabled:opacity-70"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options?.map((opt, idx) => {
                const isEliminated = eliminatedForThisQ.includes(idx);
                const isSelected = selectedOption === opt;
                const isCorrectOption = opt === currentQuestion.correctAnswer;

                let stateClasses =
                  'glass-surface-subtle hover:border-[#35C7D0]/50 text-[#F3F7F7]';
                if (isEliminated) {
                  stateClasses =
                    'bg-white/[0.02] border-white/5 text-[#71888C]/40 line-through pointer-events-none';
                } else if (phase === 'feedback') {
                  if (isCorrectOption) {
                    stateClasses =
                      'bg-[#39C99A]/15 border-[#39C99A] text-[#F3F7F7]';
                  } else if (isSelected && !isCorrectOption) {
                    stateClasses =
                      'bg-[#F16F75]/15 border-[#F16F75] text-[#F3F7F7]';
                  } else {
                    stateClasses = 'glass-surface-subtle opacity-60 text-[#A8BEC1]';
                  }
                } else if (isSelected) {
                  stateClasses =
                    'bg-[#16A6B5]/20 border-[#35C7D0] text-[#F3F7F7] shadow-[0_0_0_1px_rgba(53,199,208,0.4)]';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={phase === 'feedback' || isEliminated}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedOption(opt);
                    }}
                    className={`min-h-[54px] w-full px-4 py-3 rounded-2xl border text-right flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer disabled:cursor-default ${stateClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                          isSelected && phase === 'answering'
                            ? 'bg-[#35C7D0] text-[#010E11]'
                            : 'bg-white/10 text-[#A8BEC1]'
                        }`}
                      >
                        {ARABIC_OPTION_LETTERS[idx] ?? idx + 1}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug">
                        {opt}
                      </span>
                    </div>

                    {phase === 'feedback' && isCorrectOption && (
                      <CheckCircle2 size={20} className="text-[#39C99A] shrink-0" />
                    )}
                    {phase === 'feedback' && isSelected && !isCorrectOption && (
                      <XCircle size={20} className="text-[#F16F75] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback Explanation Box */}
          {phase === 'feedback' && feedbackData && (
            <div
              className={`rounded-2xl p-4 border space-y-1.5 ${
                feedbackData.isCorrect
                  ? 'bg-[#39C99A]/12 border-[#39C99A]/40'
                  : 'bg-[#F16F75]/10 border-[#F16F75]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-bold">
                <span
                  className={
                    feedbackData.isCorrect ? 'text-[#39C99A]' : 'text-[#F16F75]'
                  }
                >
                  {feedbackData.isCorrect
                    ? 'إجابة صحيحة'
                    : feedbackData.isTimedOut
                    ? 'انتهى الوقت المحدد'
                    : feedbackData.isSkipped
                    ? 'تم تخطي السؤال'
                    : 'إجابة غير صحيحة'}
                </span>
                {feedbackData.isCorrect && (
                  <span className="text-[#39C99A] tabular-nums">
                    +{feedbackData.pointsEarned} نقطة
                  </span>
                )}
              </div>
              {!feedbackData.isCorrect && (
                <p className="text-xs sm:text-sm font-semibold text-[#F3F7F7]">
                  الإجابة الصحيحة: {currentQuestion.correctAnswer}
                </p>
              )}
              <p className="text-xs sm:text-sm text-[#A8BEC1] leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Action Bar */}
      <footer className="space-y-3 pb-2">
        {phase === 'answering' ? (
          <>
            {/* Helpers Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentQuestion.options && currentQuestion.options.length >= 4 && (
                  <button
                    type="button"
                    disabled={
                      eliminatedForThisQ.length > 0 ||
                      db.progress.coins < REWARD_RULES.hintEliminateCost
                    }
                    onClick={handleUseEliminate}
                    className="min-h-[42px] px-3 py-1.5 rounded-xl glass-surface-subtle text-xs font-medium text-[#A8BEC1] hover:text-[#F3F7F7] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Sparkles size={14} className="text-[#35C7D0]" />
                    <span>حذف خيارين ({REWARD_RULES.hintEliminateCost})</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={
                    isHintRevealed || db.progress.coins < REWARD_RULES.hintRevealCost
                  }
                  onClick={handleRevealHint}
                  className="min-h-[42px] px-3 py-1.5 rounded-xl glass-surface-subtle text-xs font-medium text-[#A8BEC1] hover:text-[#F3F7F7] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  <HelpCircle size={14} className="text-[#F2B85B]" />
                  <span>تلميح ({REWARD_RULES.hintRevealCost})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSubmitAnswer('', true, false)}
                className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#71888C] hover:text-[#F3F7F7] inline-flex items-center gap-1 cursor-pointer"
              >
                <SkipForward size={14} />
                <span>تخطي</span>
              </button>
            </div>

            {/* Confirm Answer Button */}
            <button
              type="button"
              disabled={!canConfirm}
              onClick={() => handleSubmitAnswer()}
              className="w-full min-h-[52px] rounded-2xl bg-[#16A6B5] hover:bg-[#35C7D0] disabled:bg-white/10 disabled:text-[#71888C] text-[#010E11] font-bold text-base transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              تأكيد الإجابة
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleNextQuestion}
            className="w-full min-h-[52px] rounded-2xl bg-[#39C99A] hover:bg-[#35C7D0] text-[#010E11] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {session.currentIndex + 1 >= totalCount
                ? 'عرض النتيجة النهائية'
                : 'السؤال التالي'}
            </span>
            <ArrowLeft size={18} />
          </button>
        )}
      </footer>

      {/* Pause Modal */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-[#010E11]/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="glass-surface rounded-3xl p-6 max-w-sm w-full text-center space-y-5">
            <h3 className="text-xl font-extrabold text-[#F3F7F7]">إيقاف مؤقت</h3>
            <p className="text-sm text-[#A8BEC1]">
              تم إيقاف المؤقت مؤقتاً. يمكنك استئناف اللعب أو حفظ الجلسة والخروج بأمان.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIsPaused(false);
                }}
                className="w-full min-h-[48px] rounded-xl bg-[#16A6B5] text-[#010E11] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play size={16} />
                <span>استئناف اللعب</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSafeExit({ ...session, status: 'paused' });
                }}
                className="w-full min-h-[48px] rounded-xl glass-surface-subtle text-[#F3F7F7] font-semibold text-sm cursor-pointer"
              >
                حفظ التقدم والخروج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safe Exit Confirmation */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-[#010E11]/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="glass-surface rounded-3xl p-6 max-w-sm w-full text-center space-y-5">
            <h3 className="text-xl font-extrabold text-[#F3F7F7]">مغادرة الجلسة؟</h3>
            <p className="text-sm text-[#A8BEC1]">
              سيتم حفظ تقدمك الحالي لتتمكن من المتابعة لاحقاً من الصفحة الرئيسية.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 min-h-[46px] rounded-xl glass-surface-subtle text-sm font-semibold text-[#F3F7F7] cursor-pointer"
              >
                البقاء
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSafeExit({ ...session, status: 'paused' });
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#F16F75] text-[#010E11] text-sm font-bold cursor-pointer"
              >
                حفظ وخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
