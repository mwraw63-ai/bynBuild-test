import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { APP_BRAND } from '../../core/config/brand';
import { soundEngine } from '../../core/audio/soundEngine';
import { BrandLogo } from '../../shared/widgets/BrandLogo';

interface CinematicIntroProps {
  reduceMotion: boolean;
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  reduceMotion,
  onComplete,
}) => {
  const [stage, setStage] = useState<'glow' | 'logo' | 'title' | 'exit'>('glow');

  useEffect(() => {
    soundEngine.playAmbientIntro();

    if (reduceMotion) {
      setStage('title');
      const timer = window.setTimeout(onComplete, 1800);
      return () => window.clearTimeout(timer);
    }

    const t1 = window.setTimeout(() => {
      setStage('logo');
      soundEngine.playSoftImpact();
    }, 350);

    const t2 = window.setTimeout(() => {
      setStage('title');
      soundEngine.playLogoReveal();
    }, 1050);

    const t3 = window.setTimeout(() => {
      setStage('exit');
      soundEngine.playWhoosh();
    }, 2800);

    const t4 = window.setTimeout(() => {
      onComplete();
    }, 3300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete, reduceMotion]);

  const handleSkip = () => {
    soundEngine.playClick();
    onComplete();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-10 overflow-hidden transition-opacity duration-500 ${
        stage === 'exit' ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(65% 55% at 50% 42%, rgba(22, 166, 181, 0.22) 0%, rgba(6, 49, 58, 0.35) 35%, #010E11 80%)',
      }}
    >
      {/* Top skip control */}
      <div className="w-full max-w-2xl flex items-center justify-end">
        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs font-medium text-[#A8BEC1] hover:text-[#F3F7F7] glass-surface-subtle transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>تخطي المقدمة</span>
          <ArrowLeft size={14} />
        </button>
      </div>

      {/* Center Cinematic Core */}
      <div className="relative flex flex-col items-center justify-center text-center my-auto">
        {/* Subtle geometric orbital rings */}
        {!reduceMotion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.55, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#35C7D0]/15 pointer-events-none"
          />
        )}
        {!reduceMotion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 0.35, scale: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-84 h-84 sm:w-[420px] sm:h-[420px] rounded-full border border-white/10 pointer-events-none"
          />
        )}

        {/* Logo reveal */}
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.78 }}
          animate={
            stage === 'logo' || stage === 'title' || stage === 'exit'
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.78 }
          }
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative p-6 rounded-3xl glass-surface mb-7"
        >
          <BrandLogo size={84} animateSweep={!reduceMotion} />
        </motion.div>

        {/* Typography reveal */}
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          animate={
            stage === 'title' || stage === 'exit'
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 14 }
          }
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2.5 max-w-md"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F3F7F7]">
            {APP_BRAND.name}
          </h1>
          <p className="text-base sm:text-lg font-medium text-[#A8BEC1]">
            {APP_BRAND.tagline}
          </p>
        </motion.div>
      </div>

      {/* Bottom quiet signature */}
      <div className="text-center">
        <p className="text-[11px] tracking-wider text-[#71888C]" dir="ltr">
          {APP_BRAND.developerSignature}
        </p>
      </div>
    </div>
  );
};
