import React from 'react';
import { Bell, CheckCheck, Heart, MessageCircle, ShoppingBag, Sparkles, UserPlus, X } from 'lucide-react';
import { NotificationItem } from '../types';
import { SafeImage } from './SafeImage';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
}

const ICON_MAP = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
  review: Sparkles,
  order: ShoppingBag,
  story: Sparkles,
};

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkOneRead,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#D94E28]" />
            <h2 id="notifications-title" className="font-display text-lg font-bold">
              Notifications
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all read</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
          {notifications.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6A665F]">
              You are all caught up. Likes, comments, new followers, and orders will appear here.
            </div>
          ) : (
            notifications.map((n) => {
              const Icon = ICON_MAP[n.type] || Bell;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onMarkOneRead(n.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 transition-colors cursor-pointer ${
                    n.isRead
                      ? 'border-[#EFECE6] dark:border-[#262522] bg-[#FAF9F7] dark:bg-[#111110]'
                      : 'border-[#D94E28]/40 bg-[#FFF5F2] dark:bg-[#291A16]'
                  }`}
                >
                  <SafeImage
                    src={n.actorAvatar}
                    alt={n.actorName}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm text-[#141413] dark:text-[#F5F3EF] leading-snug">
                      <span className="font-semibold mr-1">{n.actorName}</span>
                      {n.message}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-[#7A756E]">
                      <Icon className="w-3.5 h-3.5 text-[#D94E28]" />
                      <span>{n.createdAtLabel || 'Just now'}</span>
                      {!n.isRead && <span className="font-semibold text-[#D94E28]">· Unread</span>}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
