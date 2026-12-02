import React from 'react';
import { Calendar, CheckCircle2, Home, Target } from 'lucide-react';
import { PrimaryTab } from '../models/types';

interface BottomCapsuleNavProps {
  activeTab: PrimaryTab;
  onSelectTab: (tab: PrimaryTab) => void;
}

const NAV_ITEMS: { id: PrimaryTab; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'levels', label: 'المراحل', icon: CheckCircle2 },
  { id: 'calendar', label: 'التقويم', icon: Calendar },
  { id: 'achievements', label: 'الإنجازات', icon: Target },
];

export const BottomCapsuleNav: React.FC<BottomCapsuleNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-3 inset-x-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="glass-capsule-nav pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-3 px-2 py-1.5 rounded-full w-full max-w-[360px] sm:max-w-[400px]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              className={`group relative flex flex-1 items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35C7D0] ${
                isActive
                  ? 'bg-white/15 text-[#F3F7F7] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'text-[#A8BEC1]/80 hover:text-[#F3F7F7] hover:bg-white/5'
              }`}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.25 : 1.75}
                className={`shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-105 text-[#F3F7F7]' : 'group-hover:scale-105'
                }`}
              />
              <span
                className={`text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive ? 'inline-block text-[#F3F7F7]' : 'hidden sm:inline-block text-[#A8BEC1]/80'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
