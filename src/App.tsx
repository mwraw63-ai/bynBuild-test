import { useEffect, useState } from 'react';
import { soundEngine } from './core/audio/soundEngine';
import {
  loadDatabaseState,
  resetDatabaseProgress,
  saveDatabaseState,
} from './core/database/storage';
import {
  createDailySession,
  createLevelSession,
  finalizeGameSession,
  getLocalDateKey,
  isLevelUnlocked,
} from './core/engine/gameEngine';
import { ACHIEVEMENTS } from './data/achievementsData';
import { LEVELS } from './data/categoriesAndLevels';
import { QUESTIONS_BANK, getQuestionsByLevel } from './data/questionsBank';
import { AchievementsScreen } from './features/achievements/AchievementsScreen';
import { CalendarScreen } from './features/calendar/CalendarScreen';
import { CategoriesScreen } from './features/categories/CategoriesScreen';
import { HomeScreen } from './features/home/HomeScreen';
import { CinematicIntro } from './features/intro/CinematicIntro';
import { LevelsScreen } from './features/levels/LevelsScreen';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { ProfileScreen } from './features/profile/ProfileScreen';
import { QuizGameplayScreen } from './features/quiz/QuizGameplayScreen';
import { ResultsScreen } from './features/results/ResultsScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import {
  ActiveRoute,
  AppDatabaseState,
  AppSettings,
  GameSession,
  Level,
  PrimaryTab,
} from './shared/models/types';
import { BottomCapsuleNav } from './shared/widgets/BottomCapsuleNav';

export default function App() {
  const [db, setDb] = useState<AppDatabaseState>(() => loadDatabaseState());
  const [route, setRoute] = useState<ActiveRoute>(() => {
    const initial = loadDatabaseState();
    if (!initial.settings.hasSeenIntro) return { name: 'intro' };
    if (!initial.settings.hasCompletedOnboarding) return { name: 'onboarding' };
    return { name: 'tab', tab: 'home' };
  });

  // Persist DB changes cleanly & sync global document attributes (font scale, reduced motion, sound)
  useEffect(() => {
    saveDatabaseState(db);
    soundEngine.updateSettings({
      soundEnabled: db.settings.soundEnabled,
      soundVolume: db.settings.soundVolume,
      vibrationEnabled: db.settings.vibrationEnabled,
    });
    document.documentElement.setAttribute('data-font-scale', db.settings.fontScale);
    document.documentElement.setAttribute(
      'data-reduce-motion',
      String(db.settings.reduceMotion)
    );
  }, [db]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleIntroComplete = () => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, hasSeenIntro: true },
    }));
    if (!db.settings.hasCompletedOnboarding) {
      setRoute({ name: 'onboarding' });
    } else {
      setRoute({ name: 'tab', tab: 'home' });
    }
  };

  const handleOnboardingFinish = () => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, hasCompletedOnboarding: true },
    }));
    setRoute({ name: 'tab', tab: 'home' });
  };

  const handleStartLevel = (level: Level) => {
    if (!isLevelUnlocked(level, db.progress)) return;
    const questions = getQuestionsByLevel(level.id);
    if (questions.length === 0) return;

    soundEngine.playClick();
    const session = createLevelSession(level, questions);
    setDb((prev) => ({
      ...prev,
      activeSession: session,
    }));
    setRoute({ name: 'quiz', mode: 'level', levelId: level.id });
  };

  const handleStartDailyChallenge = () => {
    soundEngine.playClick();
    const todayKey = getLocalDateKey();
    const session = createDailySession(QUESTIONS_BANK, todayKey);
    setDb((prev) => ({
      ...prev,
      activeSession: session,
    }));
    setRoute({ name: 'quiz', mode: 'daily' });
  };

  const handleResumeActiveSession = () => {
    if (!db.activeSession) return;
    soundEngine.playClick();
    const resumed: GameSession = { ...db.activeSession, status: 'in_progress' };
    setDb((prev) => ({
      ...prev,
      activeSession: resumed,
    }));
    setRoute({
      name: 'quiz',
      mode: resumed.mode,
      levelId: resumed.levelId,
      resume: true,
    });
  };

  const handleUpdateActiveSession = (updatedSession: GameSession, coinsSpent = 0) => {
    setDb((prev) => ({
      ...prev,
      activeSession: updatedSession,
      progress:
        coinsSpent > 0
          ? { ...prev.progress, coins: Math.max(0, prev.progress.coins - coinsSpent) }
          : prev.progress,
    }));
  };

  const handleCompleteSession = (finishedSession: GameSession) => {
    const result = finalizeGameSession(db, finishedSession, ACHIEVEMENTS);
    if (result.newlyUnlockedAchievementIds.length > 0) {
      soundEngine.playAchievement();
    }
    setDb(result.nextState);
    setRoute({
      name: 'results',
      sessionId: finishedSession.id,
      newlyUnlockedAchievementIds: result.newlyUnlockedAchievementIds,
      xpEarned: result.xpEarned,
      coinsEarned: result.coinsEarned,
      starsEarned: result.starsEarned,
    });
  };

  const handleSafeExitQuiz = (pausedSession: GameSession) => {
    setDb((prev) => ({
      ...prev,
      activeSession: pausedSession,
    }));
    setRoute({ name: 'tab', tab: 'home' });
  };

  const handleSelectTab = (tab: PrimaryTab) => {
    soundEngine.playClick();
    setRoute({ name: 'tab', tab });
  };

  const showBottomNav =
    route.name === 'tab' || route.name === 'categories' || route.name === 'levels';

  const activeNavTab: PrimaryTab =
    route.name === 'tab'
      ? route.tab
      : route.name === 'levels' || route.name === 'categories'
      ? 'levels'
      : 'home';

  return (
    <div className="ambient-canvas min-h-dvh text-[#F3F7F7]">
      {route.name === 'intro' && (
        <CinematicIntro
          reduceMotion={db.settings.reduceMotion}
          onComplete={handleIntroComplete}
        />
      )}

      {route.name === 'onboarding' && (
        <OnboardingScreen onFinish={handleOnboardingFinish} />
      )}

      {route.name === 'quiz' && db.activeSession && (
        <QuizGameplayScreen
          db={db}
          session={db.activeSession}
          onUpdateSession={handleUpdateActiveSession}
          onCompleteSession={handleCompleteSession}
          onSafeExit={handleSafeExitQuiz}
        />
      )}

      {route.name === 'results' && (() => {
        const sess = db.sessions.find((s) => s.id === route.sessionId);
        if (!sess) {
          return (
            <div className="p-8 text-center">
              <button
                type="button"
                onClick={() => setRoute({ name: 'tab', tab: 'home' })}
                className="px-5 py-2.5 rounded-xl bg-[#16A6B5] text-[#010E11] font-bold"
              >
                العودة للرئيسية
              </button>
            </div>
          );
        }
        return (
          <ResultsScreen
            db={db}
            session={sess}
            xpEarned={route.xpEarned}
            coinsEarned={route.coinsEarned}
            starsEarned={route.starsEarned}
            newlyUnlockedAchievementIds={route.newlyUnlockedAchievementIds}
            onRetry={() => {
              if (sess.mode === 'daily') {
                handleStartDailyChallenge();
              } else if (sess.levelId) {
                const realLvl = LEVELS.find((l) => l.id === sess.levelId);
                if (realLvl) handleStartLevel(realLvl);
              }
            }}
            onNextLevel={(nextLvl) => handleStartLevel(nextLvl)}
            onGoHome={() => setRoute({ name: 'tab', tab: 'home' })}
          />
        );
      })()}

      {route.name !== 'intro' &&
        route.name !== 'onboarding' &&
        route.name !== 'quiz' &&
        route.name !== 'results' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-3">
            {route.name === 'tab' && route.tab === 'home' && (
              <HomeScreen
                db={db}
                onOpenProfile={() => {
                  soundEngine.playClick();
                  setRoute({ name: 'profile' });
                }}
                onOpenSettings={() => {
                  soundEngine.playClick();
                  setRoute({ name: 'settings' });
                }}
                onOpenCategories={() => {
                  soundEngine.playClick();
                  setRoute({ name: 'categories' });
                }}
                onOpenCategoryLevels={(categoryId) => {
                  soundEngine.playClick();
                  setRoute({ name: 'levels', categoryId });
                }}
                onStartDailyChallenge={handleStartDailyChallenge}
                onStartLevel={handleStartLevel}
                onResumeActiveSession={handleResumeActiveSession}
                onOpenAchievements={() => handleSelectTab('achievements')}
              />
            )}

            {route.name === 'tab' && route.tab === 'levels' && (
              <LevelsScreen db={db} onStartLevel={handleStartLevel} />
            )}

            {route.name === 'tab' && route.tab === 'calendar' && (
              <CalendarScreen
                db={db}
                onStartDailyChallenge={handleStartDailyChallenge}
              />
            )}

            {route.name === 'tab' && route.tab === 'achievements' && (
              <AchievementsScreen db={db} />
            )}

            {route.name === 'categories' && (
              <CategoriesScreen
                db={db}
                onBack={() => setRoute({ name: 'tab', tab: 'home' })}
                onSelectCategory={(categoryId) =>
                  setRoute({ name: 'levels', categoryId })
                }
              />
            )}

            {route.name === 'levels' && (
              <LevelsScreen
                db={db}
                initialCategoryId={route.categoryId}
                onBack={() => setRoute({ name: 'categories' })}
                onStartLevel={handleStartLevel}
              />
            )}

            {route.name === 'profile' && (
              <ProfileScreen
                db={db}
                onBack={() => setRoute({ name: 'tab', tab: 'home' })}
                onOpenSettings={() => setRoute({ name: 'settings' })}
                onUpdateUser={(name, avatarId) =>
                  setDb((prev) => ({
                    ...prev,
                    user: { ...prev.user, name, avatarId },
                  }))
                }
                onRestoreDatabase={(restored) => setDb(restored)}
              />
            )}

            {route.name === 'settings' && (
              <SettingsScreen
                settings={db.settings}
                onBack={() => setRoute({ name: 'tab', tab: 'home' })}
                onUpdateSettings={updateSettings}
                onReplayIntro={() => setRoute({ name: 'intro' })}
                onResetProgress={() => {
                  const resetDb = resetDatabaseProgress(true);
                  setDb(resetDb);
                  setRoute({ name: 'tab', tab: 'home' });
                }}
              />
            )}
          </div>
        )}

      {showBottomNav && (
        <BottomCapsuleNav activeTab={activeNavTab} onSelectTab={handleSelectTab} />
      )}
    </div>
  );
}
