import React, { useState } from 'react';
import { ArrowLeft, BrainCircuit, CalendarCheck, Compass } from 'lucide-react';
import { APP_BRAND } from '../../core/config/brand';
import { soundEngine } from '../../core/audio/soundEngine';
import { BrandLogo } from '../../shared/widgets/BrandLogo';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const SLIDES = [
  {
    icon: Compass,
    title: 'عشرة مسارات معرفية متكاملة',
    body: 'تنقّل بين الثقافة العامة، المنطق، الألغاز، العلوم، التاريخ، الرياضيات، والتكنولوجيا بمحتوى عربي دقيق ومُختبر.',
  },
  {
    icon: BrainCircuit,
    title: 'مراحل متدرجة ومساعدات ذكية',
    body: 'تدرّج من مستوى مبتدئ إلى أسطوري، واجمع النجوم ونقاط الخبرة والعملات، مع تفسيرات علمية لكل إجابة.',
  },
  {
    icon: CalendarCheck,
    title: 'تحدّي يومي وتقويم التزام',
    body: 'أسئلة يومية متجددة وسجل نشاط بصري يحفظ تقدمك وإنجازاتك محلياً بالكامل دون انقطاع.',
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const Icon = current.icon;
  const isLast = step === SLIDES.length - 1;

  const handleNext = () => {
    soundEngine.playClick();
    if (isLast) {
      onFinish();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col justify-between px-5 py-8 max-w-xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={34} />
          <span className="text-lg font-extrabold text-[#F3F7F7]">{APP_BRAND.name}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onFinish();
          }}
          className="min-h-[44px] px-3 text-sm font-medium text-[#A8BEC1] hover:text-[#F3F7F7] transition-colors cursor-pointer"
        >
          تخطي
        </button>
      </div>

      {/* Main Slide Card */}
      <div className="my-auto py-8">
        <div className="glass-surface rounded-3xl p-7 sm:p-9 text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-2xl bg-[#16A6B5]/15 border border-[#35C7D0]/30 flex items-center justify-center text-[#35C7D0]">
            <Icon size={38} strokeWidth={1.7} />
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[#35C7D0] tabular-nums">
              {step + 1} / {SLIDES.length}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F3F7F7] leading-snug">
              {current.title}
            </h2>
            <p className="text-base text-[#A8BEC1] leading-relaxed max-w-md mx-auto">
              {current.body}
            </p>
          </div>

          {/* Step indicators */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`الانتقال إلى الشريحة ${idx + 1}`}
                onClick={() => {
                  soundEngine.playClick();
                  setStep(idx);
                }}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === step ? 'w-8 bg-[#35C7D0]' : 'w-2 bg-white/20 hover:bg-white/35'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleNext}
          className="w-full min-h-[52px] rounded-2xl bg-[#16A6B5] hover:bg-[#35C7D0] text-[#010E11] font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-[#16A6B5]/20"
        >
          <span>{isLast ? 'ابدأ الرحلة الآن' : 'التالي'}</span>
          <ArrowLeft size={18} />
        </button>
      </div>
    </div>
  );
};
