import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, MapPin, Sparkles, Upload, Video, X } from 'lucide-react';
import { GENERATED_MEDIA } from '../data/starterData';
import { MarketplaceCategory, PostKind } from '../types';
import { SafeImage } from './SafeImage';

export type ComposerMode = 'photo' | 'reel' | 'video' | 'seeri' | 'story' | 'marketplace';

interface AddMediaModalProps {
  isOpen: boolean;
  initialMode: ComposerMode;
  onClose: () => void;
  onPublishPost: (payload: {
    kind: PostKind;
    caption: string;
    location: string;
    seriesTitle: string;
    mediaUrl: string;
    aspectRatio: '1:1' | '4:3' | '9:16';
    isMemory: boolean;
    memoryDateLabel: string;
  }) => Promise<void>;
  onPublishStory: (payload: {
    caption: string;
    location: string;
    mediaUrl: string;
  }) => Promise<void>;
  onPublishMarketplace: (payload: {
    title: string;
    description: string;
    priceUsd: number;
    location: string;
    category: MarketplaceCategory;
    imageUrl: string;
  }) => Promise<void>;
}

const PRESET_MEDIA = [
  { label: 'Istanbul Terrace', url: GENERATED_MEDIA.rooftopIstanbul },
  { label: 'Marrakech Bazaar', url: GENERATED_MEDIA.bazaarReel },
  { label: 'Amalfi Cove', url: GENERATED_MEDIA.coastalReel },
  { label: 'Alpine Morning', url: GENERATED_MEDIA.mountainMemory },
  { label: 'Artisan Ceramic', url: GENERATED_MEDIA.ceramicPitcher },
  { label: 'Leather Bag', url: GENERATED_MEDIA.leatherBag },
];

export const AddMediaModal: React.FC<AddMediaModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onPublishPost,
  onPublishStory,
  onPublishMarketplace,
}) => {
  const [mode, setMode] = useState<ComposerMode>(initialMode);
  const [mediaUrl, setMediaUrl] = useState<string>(GENERATED_MEDIA.rooftopIstanbul);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('Istanbul, Turkey');
  const [seriesTitle, setSeriesTitle] = useState('');
  const [isMemory, setIsMemory] = useState(false);
  const [marketTitle, setMarketTitle] = useState('');
  const [marketPrice, setMarketPrice] = useState('75');
  const [marketCategory, setMarketCategory] = useState<MarketplaceCategory>('Ceramics');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'reel' || initialMode === 'seeri') {
      setMediaUrl(GENERATED_MEDIA.bazaarReel);
    } else if (initialMode === 'marketplace') {
      setMediaUrl(GENERATED_MEDIA.ceramicPitcher);
    }
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Camera access unavailable here. You can upload a photo or pick a scene below.');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const maxW = 720;
    const scale = Math.min(1, maxW / (video.videoWidth || maxW));
    canvas.width = Math.round((video.videoWidth || 720) * scale);
    canvas.height = Math.round((video.videoHeight || 540) * scale);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      setMediaUrl(dataUrl);
    }
    stopCamera();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 800;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setMediaUrl(canvas.toDataURL('image/jpeg', 0.74));
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const detectCity = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(2);
        const lon = pos.coords.longitude.toFixed(2);
        setLocation(`Near ${lat}°, ${lon}°`);
      },
      () => {
        setLocation('Istanbul, Turkey');
      }
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'story') {
        await onPublishStory({
          caption: caption.trim() || 'Shared a new moment on Sultagram.',
          location: location.trim() || 'Istanbul, Turkey',
          mediaUrl,
        });
      } else if (mode === 'marketplace') {
        await onPublishMarketplace({
          title: marketTitle.trim() || 'Handcrafted Studio Piece',
          description: caption.trim() || 'Available for local pickup or insured delivery via Google Pay.',
          priceUsd: Math.max(1, Number(marketPrice) || 50),
          location: location.trim() || 'Istanbul, Turkey',
          category: marketCategory,
          imageUrl: mediaUrl,
        });
      } else {
        await onPublishPost({
          kind: mode,
          caption: caption.trim() || 'Captured on Sultagram.',
          location: location.trim() || 'Istanbul, Turkey',
          seriesTitle: mode === 'seeri' ? seriesTitle.trim() || 'City Diary · Ep. 1' : '',
          mediaUrl,
          aspectRatio: mode === 'reel' || mode === 'seeri' ? '9:16' : '4:3',
          isMemory,
          memoryDateLabel: isMemory ? 'Saved Today' : '',
        });
      }
      setCaption('');
      setMarketTitle('');
      setSeriesTitle('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-media-title"
    >
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#D94E28]" />
            <h2 id="add-media-title" className="font-display text-lg font-bold">
              Create &amp; Publish
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#EFECE6] dark:bg-[#1F1E1C] rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'photo', label: 'Photo' },
              { id: 'reel', label: 'Reel' },
              { id: 'video', label: 'Video' },
              { id: 'seeri', label: 'Seeri' },
              { id: 'story', label: 'Add Storey' },
              { id: 'marketplace', label: 'Market Item' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-white dark:bg-[#2C2A27] text-[#141413] dark:text-[#F5F3EF] shadow-xs'
                  : 'text-[#6A665F] dark:text-[#9A958C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Camera / Upload / Preview */}
          <div className="space-y-2.5">
            <div className="relative rounded-2xl overflow-hidden border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110]">
              {cameraActive ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-56 object-cover bg-black"
                  />
                  <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-xs font-semibold shadow-lg cursor-pointer"
                    >
                      Capture Frame
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2 rounded-xl bg-black/70 text-white text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <SafeImage
                  src={mediaUrl}
                  alt="Selected media preview"
                  className="w-full h-52 object-cover"
                />
              )}
            </div>

            {cameraError && (
              <p className="text-xs text-[#D94E28]">{cameraError}</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startCamera}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#D94E28]" />
                <span>Open Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {PRESET_MEDIA.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setMediaUrl(preset.url)}
                  className={`shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    mediaUrl === preset.url ? 'border-[#D94E28]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={preset.url} alt={preset.label} className="w-16 h-12 object-cover" />
                </button>
              ))}
            </div>
          </div>

          {mode === 'marketplace' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold">Item Title</label>
                <input
                  type="text"
                  required
                  maxLength={90}
                  value={marketTitle}
                  onChange={(e) => setMarketTitle(e.target.value)}
                  placeholder="Handcrafted Ceramic Bowl"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Price (USD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={100000}
                  value={marketPrice}
                  onChange={(e) => setMarketPrice(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm font-mono-num"
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <label className="text-xs font-semibold">Category</label>
                <select
                  value={marketCategory}
                  onChange={(e) => setMarketCategory(e.target.value as MarketplaceCategory)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
                >
                  <option value="Ceramics">Ceramics</option>
                  <option value="Leather">Leather</option>
                  <option value="Art">Art</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Tech">Tech</option>
                </select>
              </div>
            </div>
          )}

          {mode === 'seeri' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-[#D94E28]" />
                <span>Seeri Series &amp; Episode Title</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={seriesTitle}
                onChange={(e) => setSeriesTitle(e.target.value)}
                placeholder="e.g. Old Town Mornings · Ep. 3"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold">Location</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={100}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
              <button
                type="button"
                onClick={detectCity}
                className="min-h-[40px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-[#D94E28]" />
                <span>Detect</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {mode === 'marketplace' ? 'Item Description' : 'Caption'}
            </label>
            <textarea
              rows={3}
              required
              maxLength={mode === 'story' ? 220 : 600}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a story, location note, or details..."
              className="w-full p-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
            />
          </div>

          {(mode === 'photo' || mode === 'video' || mode === 'reel' || mode === 'seeri') && (
            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isMemory}
                onChange={(e) => setIsMemory(e.target.checked)}
                className="w-4 h-4 accent-[#0F766E] rounded"
              />
              <Sparkles className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Save directly into your Profile Memory timeline</span>
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ImagePlus className="w-4 h-4" />
            <span>
              {submitting
                ? 'Publishing...'
                : mode === 'story'
                ? 'Add to Storey'
                : mode === 'marketplace'
                ? 'Publish to Marketplace'
                : 'Publish to Sultagram'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
