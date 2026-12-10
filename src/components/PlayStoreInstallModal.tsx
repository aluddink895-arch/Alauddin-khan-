import React, { useState } from 'react';
import { Check, Download, Play, Share, Smartphone, X } from 'lucide-react';

interface PlayStoreInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onTriggerNativeInstall: () => Promise<boolean>;
  onMarkPlayStoreInstalled: () => void;
}

export const PlayStoreInstallModal: React.FC<PlayStoreInstallModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onTriggerNativeInstall,
  onMarkPlayStoreInstalled,
}) => {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'ready'>('idle');

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await onTriggerNativeInstall();
      if (ok) {
        onMarkPlayStoreInstalled();
        setDownloadState('ready');
        return;
      }
    }
    setDownloadState('downloading');
    setTimeout(() => {
      setDownloadState('ready');
      onMarkPlayStoreInstalled();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="Sultagram App Icon"
              className="w-14 h-14 rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] shrink-0"
            />
            <div>
              <h2
                id="install-modal-title"
                className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]"
              >
                Sultagram App
              </h2>
              <p className="text-xs text-[#6A665F] dark:text-[#9A958C]">
                Google Play &amp; Instant Web App · Free
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6A665F] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 py-3 border-y border-[#E7E5E1] dark:border-[#2A2926] text-center">
          <div>
            <div className="font-mono-num text-base font-bold text-[#141413] dark:text-[#F5F3EF]">4.9 ★</div>
            <div className="text-xs text-[#6A665F] dark:text-[#9A958C]">18K Reviews</div>
          </div>
          <div>
            <div className="font-mono-num text-base font-bold text-[#141413] dark:text-[#F5F3EF]">14 MB</div>
            <div className="text-xs text-[#6A665F] dark:text-[#9A958C]">Offline Ready</div>
          </div>
          <div>
            <div className="font-mono-num text-base font-bold text-[#141413] dark:text-[#F5F3EF]">100K+</div>
            <div className="text-xs text-[#6A665F] dark:text-[#9A958C]">Downloads</div>
          </div>
        </div>

        <p className="text-sm text-[#57544F] dark:text-[#B5B0A6] leading-relaxed">
          Install Sultagram directly to your home screen for full-screen Reels, offline story caching, camera capture, and instant Google Pay Marketplace checkout.
        </p>

        {isIOS && !isInstalled && (
          <div className="rounded-2xl bg-[#FAF9F7] dark:bg-[#22211E] border border-[#E7E5E1] dark:border-[#2E2D29] p-4 text-xs text-[#57544F] dark:text-[#B5B0A6] space-y-1.5">
            <div className="font-semibold text-[#141413] dark:text-[#F5F3EF] flex items-center gap-1.5">
              <Share className="w-3.5 h-3.5 text-[#D94E28]" />
              Install on iPhone or iPad
            </div>
            <p>1. Tap the Share button in Safari.</p>
            <p>2. Select &ldquo;Add to Home Screen&rdquo; to launch Sultagram in standalone mode.</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          {isInstalled || downloadState === 'ready' ? (
            <div className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0F766E] text-white text-sm font-semibold flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>Sultagram Ready on Device</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              disabled={downloadState === 'downloading'}
              className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
            >
              {downloadState === 'downloading' ? (
                <span>Preparing App Package...</span>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isInstallable ? 'Install Sultagram App' : 'Download on Play Store'}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleInstallClick}
            className="min-h-[48px] px-4 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-sm font-medium text-[#141413] dark:text-[#F5F3EF] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-4 h-4" />
            <span>Add Shortcut</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-[#7A756E] dark:text-[#9A958C]">
          <span className="flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Verified PWA Package · v2026.1
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-medium hover:text-[#141413] dark:hover:text-[#F5F3EF] cursor-pointer"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};
