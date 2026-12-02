import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, Search } from 'lucide-react';
import { CATEGORIES, LEVELS } from '../../data/categoriesAndLevels';
import { AppDatabaseState } from '../../shared/models/types';
import { IconByName } from '../../shared/widgets/IconByName';

interface CategoriesScreenProps {
  db: AppDatabaseState;
  onBack: () => void;
  onSelectCategory: (categoryId: string) => void;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  db,
  onBack,
  onSelectCategory,
}) => {
  const [query, setQuery] = useState('');

  const filteredCategories = useMemo(() => {
    const q = query.trim();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (cat) => cat.title.includes(q) || cat.description.includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6 pb-28">
      <header className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة"
            className="min-h-[44px] min-w-[44px] rounded-full glass-surface-subtle flex items-center justify-center text-[#F3F7F7] hover:border-[#35C7D0]/50 cursor-pointer"
          >
            <ArrowRight size={20} />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">التصنيفات</h1>
            <p className="text-xs text-[#A8BEC1]">عشرة مجالات معرفية متخصصة</p>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71888C] pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن تصنيف معرفي..."
          className="w-full min-h-[48px] pr-11 pl-4 rounded-2xl glass-surface-subtle text-sm text-[#F3F7F7] placeholder:text-[#71888C] focus:outline-none focus:border-[#35C7D0]/60"
        />
      </div>

      {filteredCategories.length === 0 ? (
        <div className="glass-surface-subtle rounded-2xl p-8 text-center text-sm text-[#A8BEC1]">
          لا توجد تصنيفات مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((cat) => {
            const catLevels = LEVELS.filter((l) => l.categoryId === cat.id);
            const completedCount = catLevels.filter(
              (l) => db.progress.levelProgress[l.id]?.completed
            ).length;
            const pct = catLevels.length
              ? Math.round((completedCount / catLevels.length) * 100)
              : 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="glass-surface hover:border-[#35C7D0]/50 rounded-2xl p-5 text-right flex flex-col justify-between gap-4 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#16A6B5]/15 border border-[#35C7D0]/25 flex items-center justify-center text-[#35C7D0] shrink-0">
                      <IconByName name={cat.iconName} size={22} />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h2 className="text-base font-bold text-[#F3F7F7]">{cat.title}</h2>
                      <p className="text-xs text-[#A8BEC1] leading-relaxed">{cat.description}</p>
                    </div>
                  </div>
                  <ChevronLeft size={18} className="text-[#71888C] shrink-0 mt-1" />
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs text-[#A8BEC1] tabular-nums">
                    <span>
                      {catLevels.length} مراحل · {cat.difficultyLabel}
                    </span>
                    <span className="font-semibold text-[#35C7D0]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#010E11]/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A6B5] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
