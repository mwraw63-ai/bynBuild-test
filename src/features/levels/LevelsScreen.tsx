import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Play, Star } from 'lucide-react';
import { isLevelUnlocked } from '../../core/engine/gameEngine';
import { CATEGORIES, LEVELS } from '../../data/categoriesAndLevels';
import { getQuestionsByLevel } from '../../data/questionsBank';
import {
  AppDatabaseState,
  DIFFICULTY_ORDER,
  DifficultyTier,
  Level,
} from '../../shared/models/types';
import { IconByName } from '../../shared/widgets/IconByName';

interface LevelsScreenProps {
  db: AppDatabaseState;
  initialCategoryId?: string;
  onBack?: () => void;
  onStartLevel: (level: Level) => void;
}

export const LevelsScreen: React.FC<LevelsScreenProps> = ({
  db,
  initialCategoryId,
  onBack,
  onStartLevel,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId ?? 'all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | DifficultyTier>('all');

  const filteredLevels = useMemo(() => {
    return LEVELS.filter((lvl) => {
      if (selectedCategory !== 'all' && lvl.categoryId !== selectedCategory) return false;
      if (selectedDifficulty !== 'all' && lvl.difficulty !== selectedDifficulty) return false;
      return true;
    });
  }, [selectedCategory, selectedDifficulty]);

  const activeCategoryObj =
    selectedCategory === 'all' ? null : CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="space-y-6 pb-28">
      <header className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="العودة"
              className="min-h-[44px] min-w-[44px] rounded-full glass-surface-subtle flex items-center justify-center text-[#F3F7F7] hover:border-[#35C7D0]/50 cursor-pointer"
            >
              <ArrowRight size={20} />
            </button>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">
              {activeCategoryObj ? activeCategoryObj.title : 'المراحل والمسارات'}
            </h1>
            <p className="text-xs text-[#A8BEC1]">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'تدرّج من مبتدئ إلى أسطوري عبر جميع التصنيفات'}
            </p>
          </div>
        </div>
      </header>

      {/* Category Filter */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#16A6B5] text-[#010E11]'
                : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
            }`}
          >
            جميع التصنيفات
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#16A6B5] text-[#010E11]'
                  : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
              }`}
            >
              <IconByName name={cat.iconName} size={14} />
              <span>{cat.title}</span>
            </button>
          ))}
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedDifficulty('all')}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedDifficulty === 'all'
                ? 'bg-white/15 text-[#F3F7F7] border border-white/20'
                : 'text-[#71888C] hover:text-[#A8BEC1]'
            }`}
          >
            كل المستويات
          </button>
          {DIFFICULTY_ORDER.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedDifficulty(tier)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedDifficulty === tier
                  ? 'bg-white/15 text-[#F3F7F7] border border-white/20'
                  : 'text-[#71888C] hover:text-[#A8BEC1]'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Levels List */}
      {filteredLevels.length === 0 ? (
        <div className="glass-surface-subtle rounded-2xl p-8 text-center text-sm text-[#A8BEC1]">
          لا توجد مراحل تطابق التصفية المختارة حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLevels.map((lvl) => {
            const cat = CATEGORIES.find((c) => c.id === lvl.categoryId);
            const unlocked = isLevelUnlocked(lvl, db.progress);
            const lp = db.progress.levelProgress[lvl.id];
            const qCount = getQuestionsByLevel(lvl.id).length;

            return (
              <div
                key={lvl.id}
                className={`glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                  !unlocked ? 'opacity-65' : 'hover:border-[#35C7D0]/45'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#A8BEC1]">
                      <span className="text-[#35C7D0] font-semibold">{cat?.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>المرحلة {lvl.orderIndex}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lvl.difficulty}</span>
                    </div>
                    <h2 className="text-lg font-bold text-[#F3F7F7]">{lvl.title}</h2>
                    <p className="text-xs text-[#A8BEC1]">{lvl.subtitle}</p>
                  </div>

                  {/* Status indicator with icon + text (not hue-only) */}
                  <div className="shrink-0 flex flex-col items-end gap-1.5">
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#71888C]">
                        <Lock size={14} />
                        <span>مقفلة</span>
                      </span>
                    ) : lp?.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#39C99A] font-semibold">
                        <CheckCircle2 size={14} />
                        <span>مكتملة</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#35C7D0] font-semibold">
                        <Play size={14} />
                        <span>متاحة</span>
                      </span>
                    )}

                    {/* Stars */}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={15}
                          fill={(lp?.stars ?? 0) >= s ? '#F2B85B' : 'transparent'}
                          className={(lp?.stars ?? 0) >= s ? 'text-[#F2B85B]' : 'text-[#71888C]/40'}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <div className="text-xs text-[#71888C] tabular-nums">
                    {unlocked ? (
                      lp ? (
                        <span>
                          أفضل نتيجة: {lp.bestScore} · الدقة {lp.bestAccuracy}%
                        </span>
                      ) : (
                        <span>{qCount} أسئلة · {lvl.recommendedSecondsPerQuestion} ث/سؤال</span>
                      )
                    ) : (
                      <span>أكمل المرحلة السابقة بنجمة على الأقل</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked || qCount === 0}
                    onClick={() => onStartLevel(lvl)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      unlocked
                        ? 'bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] cursor-pointer'
                        : 'bg-white/5 text-[#71888C] cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play size={14} />
                        <span>{lp?.completed ? 'إعادة اللعب' : 'بدء المرحلة'}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={14} />
                        <span>مقفلة</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
