import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Download,
  Settings,
  Star,
  Upload,
} from 'lucide-react';
import {
  exportDatabaseBackup,
  importDatabaseBackup,
} from '../../core/database/storage';
import { getUserLevelInfo } from '../../core/engine/gameEngine';
import { LEVELS } from '../../data/categoriesAndLevels';
import { AppDatabaseState } from '../../shared/models/types';
import { IconByName } from '../../shared/widgets/IconByName';

interface ProfileScreenProps {
  db: AppDatabaseState;
  onBack: () => void;
  onOpenSettings: () => void;
  onUpdateUser: (name: string, avatarId: string) => void;
  onRestoreDatabase: (restored: AppDatabaseState) => void;
}

const AVATAR_OPTIONS = [
  { id: 'compass', label: 'البوصلة', iconName: 'Compass' },
  { id: 'brain', label: 'المنطق', iconName: 'BrainCircuit' },
  { id: 'crown', label: 'القمة', iconName: 'Crown' },
  { id: 'atom', label: 'العلوم', iconName: 'Atom' },
  { id: 'feather', label: 'الأدب', iconName: 'Feather' },
  { id: 'star', label: 'النجم', iconName: 'Star' },
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  db,
  onBack,
  onOpenSettings,
  onUpdateUser,
  onRestoreDatabase,
}) => {
  const [nameInput, setNameInput] = useState(db.user.name);
  const [selectedAvatar, setSelectedAvatar] = useState(db.user.avatarId);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const levelInfo = getUserLevelInfo(db.progress.xp);
  const completedLevelsCount = Object.values(db.progress.levelProgress).filter(
    (lp) => lp.completed
  ).length;
  const totalStars = Object.values(db.progress.levelProgress).reduce(
    (sum, lp) => sum + lp.stars,
    0
  );
  const overallAccuracy =
    db.progress.totalAnswered > 0
      ? Math.round((db.progress.totalCorrectAnswers / db.progress.totalAnswered) * 100)
      : 0;

  const activeAvatarIcon =
    AVATAR_OPTIONS.find((a) => a.id === selectedAvatar)?.iconName ?? 'Compass';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'مستكشف المعرفة';
    setNameInput(cleaned);
    onUpdateUser(cleaned, selectedAvatar);
    setStatusMessage('تم حفظ بيانات الملف الشخصي.');
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleExportBackup = () => {
    const json = exportDatabaseBackup(db);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('تم تصدير النسخة الاحتياطية بنجاح.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const restored = importDatabaseBackup(content);
      if (restored) {
        onRestoreDatabase(restored);
        setNameInput(restored.user.name);
        setSelectedAvatar(restored.user.avatarId);
        setStatusMessage('تمت استعادة النسخة الاحتياطية بنجاح.');
      } else {
        setStatusMessage('ملف النسخة الاحتياطية غير صالح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-20">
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
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">الملف الشخصي</h1>
            <p className="text-xs text-[#A8BEC1]">الهوية المحلية والإحصاءات وسجل اللعب</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="الإعدادات"
          className="min-h-[44px] px-3.5 rounded-full glass-surface-subtle inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8BEC1] hover:text-[#F3F7F7] cursor-pointer"
        >
          <Settings size={16} />
          <span>الإعدادات</span>
        </button>
      </header>

      {/* Profile Header & Local Editor */}
      <form onSubmit={handleSaveProfile} className="glass-surface rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#16A6B5]/20 border border-[#35C7D0]/40 flex items-center justify-center text-[#35C7D0]">
            <IconByName name={activeAvatarIcon} size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#F3F7F7]">{db.user.name}</h2>
            <p className="text-xs text-[#35C7D0] font-semibold">
              المستوى {levelInfo.level} · {levelInfo.title}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          <div className="space-y-2">
            <label htmlFor="player-name" className="block text-xs font-semibold text-[#A8BEC1]">
              الاسم المحلي
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={32}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#010E11]/70 border border-white/15 text-sm text-[#F3F7F7] focus:outline-none focus:border-[#35C7D0]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#A8BEC1]">الرمز الشخصي</span>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  aria-label={av.label}
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    selectedAvatar === av.id
                      ? 'bg-[#16A6B5] text-[#010E11]'
                      : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
                  }`}
                >
                  <IconByName name={av.iconName} size={18} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {statusMessage ? (
            <p className="text-xs font-semibold text-[#39C99A]">{statusMessage}</p>
          ) : (
            <span className="text-xs text-[#71888C]">محفوظ محلياً على جهازك</span>
          )}
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check size={15} />
            <span>حفظ التعديلات</span>
          </button>
        </div>
      </form>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
        <div className="glass-surface-subtle rounded-2xl p-4 text-center space-y-1">
          <p className="text-xl font-extrabold text-[#35C7D0]">{db.progress.xp}</p>
          <p className="text-xs text-[#71888C]">إجمالي الخبرة XP</p>
        </div>
        <div className="glass-surface-subtle rounded-2xl p-4 text-center space-y-1">
          <div className="inline-flex items-center justify-center gap-1 text-xl font-extrabold text-[#F2B85B]">
            <Coins size={16} />
            <span>{db.progress.coins}</span>
          </div>
          <p className="text-xs text-[#71888C]">العملات</p>
        </div>
        <div className="glass-surface-subtle rounded-2xl p-4 text-center space-y-1">
          <div className="inline-flex items-center justify-center gap-1 text-xl font-extrabold text-[#F3F7F7]">
            <Star size={16} className="text-[#F2B85B]" />
            <span>{totalStars}</span>
          </div>
          <p className="text-xs text-[#71888C]">
            {completedLevelsCount} / {LEVELS.length} مرحلة
          </p>
        </div>
        <div className="glass-surface-subtle rounded-2xl p-4 text-center space-y-1">
          <p className="text-xl font-extrabold text-[#39C99A]">{overallAccuracy}%</p>
          <p className="text-xs text-[#71888C]">الدقة الكلية</p>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="glass-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[#F3F7F7]">النسخ الاحتياطي والاستعادة</h3>
          <p className="text-xs text-[#A8BEC1]">
            احفظ تقدمك كملف JSON أو استعده في أي وقت دون اتصال
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="min-h-[44px] px-4 py-2 rounded-xl glass-surface-subtle hover:border-[#35C7D0]/50 text-xs font-semibold text-[#F3F7F7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={15} />
            <span>تصدير</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl glass-surface-subtle hover:border-[#35C7D0]/50 text-xs font-semibold text-[#F3F7F7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload size={15} />
            <span>استعادة</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
      </section>

      {/* Recent Sessions */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#F3F7F7]">سجل الجولات الأخيرة</h2>
        {db.sessions.length === 0 ? (
          <div className="glass-surface-subtle rounded-2xl p-6 text-center text-sm text-[#71888C]">
            لم تُكمل أي جولة بعد. ابدأ مرحلتك الأولى من الرئيسية أو المراحل.
          </div>
        ) : (
          <div className="glass-surface-subtle rounded-2xl divide-y divide-white/10">
            {db.sessions
              .slice(-8)
              .reverse()
              .map((sess) => {
                const lvl = sess.levelId
                  ? LEVELS.find((l) => l.id === sess.levelId)
                  : undefined;
                const correct = sess.answers.filter((a) => a.isCorrect).length;
                return (
                  <div
                    key={sess.id}
                    className="p-4 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#F3F7F7] truncate">
                        {sess.mode === 'daily' ? 'التحدي اليومي' : lvl?.title ?? 'مرحلة'}
                      </p>
                      <p className="text-xs text-[#71888C] tabular-nums">
                        {correct} / {sess.questionIds.length} صحيحة ·{' '}
                        {sess.completedAt
                          ? new Date(sess.completedAt).toLocaleDateString('ar-EG')
                          : ''}
                      </p>
                    </div>
                    <span className="font-bold text-[#35C7D0] tabular-nums shrink-0">
                      {sess.score} ن
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
};
