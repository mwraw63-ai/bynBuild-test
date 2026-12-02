import React, { useMemo, useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Flame, Trophy } from 'lucide-react';
import { getLocalDateKey } from '../../core/engine/gameEngine';
import { LEVELS } from '../../data/categoriesAndLevels';
import { AppDatabaseState } from '../../shared/models/types';

interface CalendarScreenProps {
  db: AppDatabaseState;
  onStartDailyChallenge: () => void;
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const WEEKDAYS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  db,
  onStartDailyChallenge,
}) => {
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0..11
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Map YYYY-MM-DD -> sessions on that date
  const sessionsByDate = useMemo(() => {
    const map: Record<string, typeof db.sessions> = {};
    for (const sess of db.sessions) {
      if (!sess.completedAt) continue;
      const dKey = getLocalDateKey(new Date(sess.completedAt));
      if (!map[dKey]) map[dKey] = [];
      map[dKey].push(sess);
    }
    return map;
  }, [db.sessions]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay(); // 0=Sunday..6=Saturday
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { dateKey: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ dateKey: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      cells.push({ dateKey: getLocalDateKey(dt), dayNum: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDaily = db.dailyChallenges[selectedDateKey];
  const selectedSessions = sessionsByDate[selectedDateKey] ?? [];
  const totalDailyCompleted = Object.values(db.dailyChallenges).filter((d) => d.completed).length;
  const activeDaysCount = new Set([
    ...Object.keys(sessionsByDate),
    ...Object.keys(db.dailyChallenges),
  ]).size;

  return (
    <div className="space-y-6 pb-28">
      <header className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">
            التقويم وسجل النشاط
          </h1>
          <p className="text-xs text-[#A8BEC1]">
            تتبّع التحديات اليومية وسلسلة التزامك المعرفي
          </p>
        </div>

        <button
          type="button"
          onClick={onStartDailyChallenge}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <CalendarCheck size={16} />
          <span>{db.dailyChallenges[todayKey]?.completed ? 'تحدي اليوم مكتمل' : 'العب تحدي اليوم'}</span>
        </button>
      </header>

      {/* Streak & Activity Summary */}
      <div className="grid grid-cols-3 gap-3 tabular-nums">
        <div className="glass-surface rounded-2xl p-4 text-center space-y-1">
          <div className="inline-flex items-center justify-center gap-1 text-xl font-extrabold text-[#F2B85B]">
            <Flame size={18} />
            <span>{db.progress.dailyStreak}</span>
          </div>
          <p className="text-xs text-[#A8BEC1]">السلسلة الحالية</p>
        </div>
        <div className="glass-surface rounded-2xl p-4 text-center space-y-1">
          <div className="inline-flex items-center justify-center gap-1 text-xl font-extrabold text-[#35C7D0]">
            <Trophy size={18} />
            <span>{db.progress.bestDailyStreak}</span>
          </div>
          <p className="text-xs text-[#A8BEC1]">أطول سلسلة</p>
        </div>
        <div className="glass-surface rounded-2xl p-4 text-center space-y-1">
          <p className="text-xl font-extrabold text-[#39C99A]">{activeDaysCount}</p>
          <p className="text-xs text-[#A8BEC1]">أيام النشاط · {totalDailyCompleted} تحدٍّ</p>
        </div>
      </div>

      {/* Month Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="الشهر السابق"
              className="min-h-[44px] min-w-[44px] rounded-xl glass-surface-subtle flex items-center justify-center text-[#A8BEC1] hover:text-[#F3F7F7] cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
            <h2 className="text-base font-bold text-[#F3F7F7] tabular-nums">
              {ARABIC_MONTHS[viewMonth]} {viewYear}
            </h2>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="الشهر التالي"
              className="min-h-[44px] min-w-[44px] rounded-xl glass-surface-subtle flex items-center justify-center text-[#A8BEC1] hover:text-[#F3F7F7] cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#71888C] font-medium">
            {WEEKDAYS_AR.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 tabular-nums">
            {calendarDays.map((cell, index) => {
              if (!cell.dateKey || !cell.dayNum) {
                return <div key={`empty-${index}`} className="h-11" />;
              }

              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const dailyDone = Boolean(db.dailyChallenges[cell.dateKey]?.completed);
              const hasSessions = Boolean(sessionsByDate[cell.dateKey]?.length);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey!)}
                  className={`relative h-11 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#16A6B5] text-[#010E11]'
                      : dailyDone
                      ? 'bg-[#39C99A]/15 border border-[#39C99A]/40 text-[#F3F7F7]'
                      : hasSessions
                      ? 'bg-white/10 text-[#F3F7F7]'
                      : isToday
                      ? 'border border-[#35C7D0]/50 text-[#35C7D0]'
                      : 'text-[#A8BEC1] hover:bg-white/5'
                  }`}
                >
                  <span>{cell.dayNum}</span>
                  {(dailyDone || hasSessions) && (
                    <span
                      className={`mt-0.5 w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? 'bg-[#010E11]'
                          : dailyDone
                          ? 'bg-[#39C99A]'
                          : 'bg-[#35C7D0]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs text-[#71888C]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#39C99A]" />
              <span>تحدي يومي مكتمل</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#35C7D0]" />
              <span>نشاط مراحل</span>
            </span>
          </div>
        </section>

        {/* Selected Date Details */}
        <section className="lg:col-span-5 glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-base font-bold text-[#F3F7F7]">سجل اليوم المحدد</h2>
            <span className="text-xs text-[#35C7D0] tabular-nums">{selectedDateKey}</span>
          </div>

          {selectedDaily && (
            <div className="glass-surface-subtle rounded-2xl p-4 space-y-1.5 border-[#39C99A]/35">
              <p className="text-xs font-bold text-[#39C99A]">التحدي اليومي مكتمل</p>
              <p className="text-sm text-[#F3F7F7] tabular-nums">
                الإجابات الصحيحة: {selectedDaily.correctCount} / {selectedDaily.totalQuestions}
              </p>
              <p className="text-xs text-[#A8BEC1] tabular-nums">
                النقاط: {selectedDaily.score} · الزمن: {selectedDaily.elapsedSeconds} ثانية
              </p>
            </div>
          )}

          {selectedSessions.length === 0 && !selectedDaily ? (
            <div className="py-8 text-center text-sm text-[#71888C]">
              لا يوجد نشاط مسجّل في هذا التاريخ.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {selectedSessions.map((sess) => {
                const lvl = sess.levelId
                  ? LEVELS.find((l) => l.id === sess.levelId)
                  : undefined;
                const correct = sess.answers.filter((a) => a.isCorrect).length;
                const acc = sess.questionIds.length
                  ? Math.round((correct / sess.questionIds.length) * 100)
                  : 0;

                return (
                  <div
                    key={sess.id}
                    className="glass-surface-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#F3F7F7] truncate">
                        {sess.mode === 'daily' ? 'التحدي اليومي' : lvl?.title ?? 'مرحلة'}
                      </p>
                      <p className="text-xs text-[#A8BEC1] tabular-nums">
                        {correct} / {sess.questionIds.length} صحيحة · دقة {acc}%
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#35C7D0] tabular-nums shrink-0">
                      {sess.score} ن
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
