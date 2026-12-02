import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Clock,
  Film,
  Info,
  ShieldCheck,
  Smartphone,
  Trash2,
  Type,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../../core/audio/soundEngine';
import { APP_BRAND } from '../../core/config/brand';
import { AppSettings } from '../../shared/models/types';

interface SettingsScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onReplayIntro: () => void;
  onResetProgress: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onBack,
  onUpdateSettings,
  onReplayIntro,
  onResetProgress,
}) => {
  const [showResetModal, setShowResetModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const toggleSetting = (key: keyof AppSettings, value: boolean) => {
    soundEngine.playClick();
    onUpdateSettings({ [key]: value });
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="العودة"
          className="min-h-[44px] min-w-[44px] rounded-full glass-surface-subtle flex items-center justify-center text-[#F3F7F7] hover:border-[#35C7D0]/50 cursor-pointer"
        >
          <ArrowRight size={20} />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F3F7F7]">الإعدادات</h1>
          <p className="text-xs text-[#A8BEC1]">تخصيص الصوت، الحركة، اللعب، والخصوصية</p>
        </div>
      </header>

      {/* Audio & Haptics */}
      <section className="glass-surface rounded-3xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#35C7D0]">الصوت والاستجابة</h2>

        <div className="flex items-center justify-between gap-4 min-h-[44px]">
          <div className="flex items-center gap-3">
            <Volume2 size={18} className="text-[#A8BEC1]" />
            <div>
              <p className="text-sm font-semibold text-[#F3F7F7]">المؤثرات الصوتية</p>
              <p className="text-xs text-[#71888C]">أصوات الإجابات والمقدمة السينمائية</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => toggleSetting('soundEnabled', !settings.soundEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.soundEnabled ? 'bg-[#16A6B5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#F3F7F7] transition-transform ${
                settings.soundEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between text-xs text-[#A8BEC1] tabular-nums">
            <span>مستوى الصوت</span>
            <span>{Math.round(settings.soundVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.soundVolume * 100)}
            disabled={!settings.soundEnabled}
            onChange={(e) =>
              onUpdateSettings({ soundVolume: Number(e.target.value) / 100 })
            }
            onMouseUp={() => soundEngine.playClick()}
            onTouchEnd={() => soundEngine.playClick()}
            className="w-full accent-[#16A6B5] cursor-pointer disabled:opacity-40"
          />
        </div>

        <div className="flex items-center justify-between gap-4 min-h-[44px] pt-2 border-t border-white/10">
          <div className="flex items-center gap-3">
            <Smartphone size={18} className="text-[#A8BEC1]" />
            <div>
              <p className="text-sm font-semibold text-[#F3F7F7]">الاهتزاز اللمسي</p>
              <p className="text-xs text-[#71888C]">تنبيه اهتزازي خفيف عند الإجابة</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.vibrationEnabled}
            onClick={() => toggleSetting('vibrationEnabled', !settings.vibrationEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.vibrationEnabled ? 'bg-[#16A6B5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#F3F7F7] transition-transform ${
                settings.vibrationEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Gameplay, Typography & Motion */}
      <section className="glass-surface rounded-3xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#35C7D0]">العرض واللعب</h2>

        <div className="flex items-center justify-between gap-4 min-h-[44px]">
          <div className="flex items-center gap-3">
            <Clock size={18} className="text-[#A8BEC1]" />
            <div>
              <p className="text-sm font-semibold text-[#F3F7F7]">مؤقت الأسئلة</p>
              <p className="text-xs text-[#71888C]">تفعيل العدّ التنازلي أثناء الجولات</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.timerEnabled}
            onClick={() => toggleSetting('timerEnabled', !settings.timerEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.timerEnabled ? 'bg-[#16A6B5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#F3F7F7] transition-transform ${
                settings.timerEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 min-h-[44px] pt-2 border-t border-white/10">
          <div className="flex items-center gap-3">
            <Film size={18} className="text-[#A8BEC1]" />
            <div>
              <p className="text-sm font-semibold text-[#F3F7F7]">تقليل الحركة</p>
              <p className="text-xs text-[#71888C]">تخفيف الانتقالات والحركات السينمائية</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.reduceMotion}
            onClick={() => toggleSetting('reduceMotion', !settings.reduceMotion)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.reduceMotion ? 'bg-[#16A6B5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#F3F7F7] transition-transform ${
                settings.reduceMotion ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 min-h-[44px] pt-2 border-t border-white/10">
          <div className="flex items-center gap-3">
            <Bell size={18} className="text-[#A8BEC1]" />
            <div>
              <p className="text-sm font-semibold text-[#F3F7F7]">تنبيه التحدي اليومي</p>
              <p className="text-xs text-[#71888C]">تذكير داخل التطبيق بإنجاز تحدي اليوم</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            onClick={() => toggleSetting('notificationsEnabled', !settings.notificationsEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.notificationsEnabled ? 'bg-[#16A6B5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#F3F7F7] transition-transform ${
                settings.notificationsEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F3F7F7]">
            <Type size={17} className="text-[#A8BEC1]" />
            <span>حجم الخط</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'sm', label: 'صغير' },
                { id: 'md', label: 'متوسط' },
                { id: 'lg', label: 'كبير' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateSettings({ fontScale: item.id });
                }}
                className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  settings.fontScale === item.id
                    ? 'bg-[#16A6B5] text-[#010E11]'
                    : 'glass-surface-subtle text-[#A8BEC1] hover:text-[#F3F7F7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data, Privacy & About */}
      <section className="glass-surface rounded-3xl p-5 space-y-3">
        <button
          type="button"
          onClick={onReplayIntro}
          className="w-full min-h-[46px] px-4 rounded-xl glass-surface-subtle hover:border-[#35C7D0]/50 flex items-center justify-between text-sm font-semibold text-[#F3F7F7] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <Film size={17} className="text-[#35C7D0]" />
            <span>إعادة عرض المقدمة السينمائية</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowPrivacyModal(true)}
          className="w-full min-h-[46px] px-4 rounded-xl glass-surface-subtle hover:border-[#35C7D0]/50 flex items-center justify-between text-sm font-semibold text-[#F3F7F7] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <ShieldCheck size={17} className="text-[#39C99A]" />
            <span>سياسة الخصوصية</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowResetModal(true)}
          className="w-full min-h-[46px] px-4 rounded-xl bg-[#F16F75]/10 border border-[#F16F75]/30 hover:bg-[#F16F75]/20 flex items-center justify-between text-sm font-semibold text-[#F16F75] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <Trash2 size={17} />
            <span>إعادة ضبط التقدم بالكامل</span>
          </span>
        </button>
      </section>

      {/* About & Developer Signature */}
      <section className="glass-surface-subtle rounded-2xl p-5 text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F3F7F7]">
          <Info size={16} className="text-[#35C7D0]" />
          <span>
            {APP_BRAND.name} · الإصدار {APP_BRAND.version}
          </span>
        </div>
        <p className="text-xs text-[#A8BEC1]">{APP_BRAND.subtitle}</p>
        <p className="text-xs text-[#71888C] pt-1" dir="ltr">
          {APP_BRAND.developerSignature}
        </p>
      </section>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-[#010E11]/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="glass-surface rounded-3xl p-6 max-w-sm w-full text-center space-y-5">
            <h3 className="text-xl font-extrabold text-[#F3F7F7]">تأكيد إعادة الضبط</h3>
            <p className="text-sm text-[#A8BEC1]">
              سيتم حذف جميع النقاط والمراحل المكتملة والإنجازات وسجل التحدي اليومي بشكل نهائي. هل أنت متأكد؟
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="flex-1 min-h-[46px] rounded-xl glass-surface-subtle text-sm font-semibold text-[#F3F7F7] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  onResetProgress();
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#F16F75] text-[#010E11] text-sm font-bold cursor-pointer"
              >
                نعم، أعد الضبط
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 bg-[#010E11]/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="glass-surface rounded-3xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-extrabold text-[#F3F7F7]">سياسة الخصوصية</h3>
            <div className="text-xs sm:text-sm text-[#A8BEC1] space-y-2.5 leading-relaxed">
              <p>
                يعمل تطبيق <strong>{APP_BRAND.name}</strong> بنهج محلي كامل (Offline-First)؛ حيث تُحفظ جميع بيانات التقدم والإعدادات وسجل الجولات داخل مساحة التخزين المحلية على جهازك فقط.
              </p>
              <p>
                لا يقوم التطبيق بجمع أي بيانات شخصية حساسة أو مشاركة معلوماتك مع جهات خارجية، ويمكنك في أي وقت تصدير نسخة احتياطية أو مسح بياناتك بالكامل من صفحة الإعدادات.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full min-h-[46px] rounded-xl bg-[#16A6B5] text-[#010E11] text-sm font-bold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
