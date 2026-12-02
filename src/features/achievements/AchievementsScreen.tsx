import React, { useMemo, useState } from 'react';
import { CheckCircle2, Coins, Lock } from 'lucide-react';
import { ACHIEVEMENTS, computeWeeklyGoals } from '../../data/achievementsData';
import { AchievementRarity, AppDatabaseState } from '../../shared/models/types';
import { IconByName } from '../../shared/widgets/IconByName';

interface AchievementsScreenProps {
  db: AppDatabaseState;
}

const RARITY_LABELS: Record<AchievementRarity, string> = {
  Common: 'شائع',
  Rare: 'نادر',
  Epic: 'ملحمي',
  Legendary: 'أسطوري',
};

const RARITY_COLORS: Record<AchievementRarity, string> = {
  Common: 'text-[#A8BEC1]',
  Rare: 'text-[#35C7D0]',
  Epic: 'text-[#F2B85B]',
  Legendary: 'text-[#39C99A]',
};

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ db }) => {
  const [rarityFilter, setRarityFilter] = useState<'all' | AchievementRarity>('all');

  const unlockedMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const rec of db.achievements) {
      map[rec.achievementId] = rec.unlockedAt;
    }
    return map;
  }, [db.achievements]);

  const weeklyGoals = useMemo(() => computeWeeklyGoals(db), [db]);

  const filteredAchievements = useMemo(() => {
    if (rarityFilter === 'all') return ACHIEVEMENTS;
    return ACHIEVEMENTS.filter((a) => a.rarity === rarityFilter);
  }, [rarityFilter]);

  return (
    <div className="space-y-6 pb-28">
      <header className="pt-2 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">
            الإنجازات والأهداف
          </h1>
          <p className="text-xs text-[#A8BEC1] tabular-nums">
            محقق {db.achievements.length} من أصل {ACHIEVEMENTS.length} إنجازاً
          </p>
        </div>
      </header>

      {/* Weekly Goals */}
      <section className="glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#F3F7F7]">الأهداف الأسبوعية</h2>
          <span className="text-xs text-[#35C7D0]">آخر 7 أيام</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {weeklyGoals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
            const done = goal.current >= goal.target;
            return (
              <div key={goal.id} className="glass-surface-subtle rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3F7F7]">{goal.title}</h3>
                    <p className="text-xs text-[#71888C]">{goal.description}</p>
                  </div>
                  {done && <CheckCircle2 size={18} className="text-[#39C99A] shrink-0" />}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#A8BEC1] tabular-nums">
                    <span>
                      {goal.current} / {goal.target} {goal.unit}
                    </span>
                    <span className={done ? 'text-[#39C99A] font-semibold' : 'text-[#35C7D0]'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#010E11]/70 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        done ? 'bg-[#39C99A]' : 'bg-[#16A6B5]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rarity Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setRarityFilter('all')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            rarityFilter === 'all'
              ? 'bg-[#16A6B5] text-[#010E11]'
              : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
          }`}
        >
          الكل ({ACHIEVEMENTS.length})
        </button>
        {(['Common', 'Rare', 'Epic', 'Legendary'] as AchievementRarity[]).map((rarity) => (
          <button
            key={rarity}
            type="button"
            onClick={() => setRarityFilter(rarity)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              rarityFilter === rarity
                ? 'bg-[#16A6B5] text-[#010E11]'
                : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
            }`}
          >
            {RARITY_LABELS[rarity]}
          </button>
        ))}
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((ach) => {
          const unlockedAt = unlockedMap[ach.id];
          const isUnlocked = Boolean(unlockedAt);

          return (
            <div
              key={ach.id}
              className={`glass-surface rounded-2xl p-5 flex items-start justify-between gap-4 transition-all ${
                isUnlocked ? 'border-[#39C99A]/35' : 'opacity-75'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? 'bg-[#39C99A]/15 text-[#39C99A] border border-[#39C99A]/35'
                      : 'bg-white/5 text-[#71888C] border border-white/10'
                  }`}
                >
                  <IconByName name={ach.iconName} size={22} />
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-bold ${RARITY_COLORS[ach.rarity]}`}>
                      {RARITY_LABELS[ach.rarity]}
                    </span>
                    <span aria-hidden="true" className="text-[#71888C]">·</span>
                    <span className="text-[#A8BEC1] tabular-nums">+{ach.xpReward} XP</span>
                    <span aria-hidden="true" className="text-[#71888C]">·</span>
                    <span className="inline-flex items-center gap-1 text-[#F2B85B] tabular-nums">
                      <Coins size={12} />
                      {ach.coinsReward}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#F3F7F7]">{ach.title}</h3>
                  <p className="text-xs text-[#A8BEC1] leading-relaxed">{ach.description}</p>
                </div>
              </div>

              <div className="shrink-0">
                {isUnlocked ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#39C99A]">
                    <CheckCircle2 size={15} />
                    <span>محقق</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-[#71888C]">
                    <Lock size={14} />
                    <span>مقفل</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
