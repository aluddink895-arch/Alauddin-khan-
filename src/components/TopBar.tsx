import React from 'react';
import { Camera } from 'lucide-react';
import { AppSection } from '../types';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenAddModal: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'feed', label: 'Feed' },
  { id: 'reels', label: 'Reels' },
  { id: 'friends', label: 'Friends' },
  { id: 'marketplace', label: 'Market' },
  { id: 'profile', label: 'Profile' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onOpenAddModal,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-[#E7E5E1] dark:border-[#262522] bg-[#FAF9F7]/90 dark:bg-[#111110]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('feed')}
          className="font-display text-xl font-extrabold tracking-tight text-[#141413] dark:text-[#F5F3EF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E28] rounded-md px-1"
        >
          Sultagram
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E28] rounded ${
                  active
                    ? 'text-[#141413] dark:text-[#F5F3EF]'
                    : 'text-[#6A665F] dark:text-[#9A958C] hover:text-[#141413] dark:hover:text-[#F5F3EF]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#D94E28] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D94E28]"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>Add Media</span>
          </button>
        </div>
      </div>
    </header>
  );
};
