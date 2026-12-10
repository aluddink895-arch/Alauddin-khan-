import React from 'react';
import { Clapperboard, Compass, ShoppingBag, User, Users } from 'lucide-react';
import { AppSection } from '../types';

interface BottomNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const MOBILE_TABS: { id: AppSection; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'feed', label: 'Feed', Icon: Compass },
  { id: 'reels', label: 'Reels', Icon: Clapperboard },
  { id: 'friends', label: 'Friends', Icon: Users },
  { id: 'marketplace', label: 'Market', Icon: ShoppingBag },
  { id: 'profile', label: 'Profile', Icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeSection, onNavigate }) => {
  return (
    <nav
      aria-label="Mobile thumb navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FAF9F7]/95 dark:bg-[#111110]/95 backdrop-blur-md border-t border-[#E7E5E1] dark:border-[#262522] grid grid-cols-5 items-center"
    >
      {MOBILE_TABS.map(({ id, label, Icon }) => {
        const active = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              active
                ? 'text-[#D94E28]'
                : 'text-[#6A665F] dark:text-[#9A958C]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
