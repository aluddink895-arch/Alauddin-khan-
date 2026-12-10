import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Heart,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Send,
  Share2,
  UserCheck,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Post, PostComment, UserProfile } from '../types';
import { SafeImage } from './SafeImage';

interface ReelsViewProps {
  posts: Post[];
  initialPostId?: string | null;
  commentsByPost: Record<string, PostComment[]>;
  likedPostIds: Set<string>;
  followingIds: Set<string>;
  suggestedUsers: UserProfile[];
  currentUserId: string | null;
  onToggleLikePost: (post: Post) => void;
  onAddComment: (post: Post, text: string) => Promise<void>;
  onSharePost: (post: Post) => void;
  onToggleFollow: (target: UserProfile) => void;
  onOpenAddModal: (defaultMode?: 'photo' | 'reel' | 'video' | 'seeri' | 'story') => void;
}

export const ReelsView: React.FC<ReelsViewProps> = ({
  posts,
  initialPostId,
  commentsByPost,
  likedPostIds,
  followingIds,
  suggestedUsers,
  currentUserId,
  onToggleLikePost,
  onAddComment,
  onSharePost,
  onToggleFollow,
  onOpenAddModal,
}) => {
  const videoPosts = useMemo(
    () => posts.filter((p) => p.kind === 'reel' || p.kind === 'seeri' || p.kind === 'video'),
    [posts]
  );

  const activeList = videoPosts.length > 0 ? videoPosts : posts;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(18);
  const [commentText, setCommentText] = useState('');
  const [heartBurst, setHeartBurst] = useState(false);
  const [justShared, setJustShared] = useState(false);

  useEffect(() => {
    if (initialPostId) {
      const idx = activeList.findIndex((p) => p.id === initialPostId);
      if (idx >= 0) {
        setActiveIndex(idx);
        setProgress(0);
        setIsPlaying(true);
      }
    }
  }, [initialPostId, activeList]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeIndex]);

  const currentReel = activeList[activeIndex] || activeList[0];

  if (!currentReel) {
    return (
      <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-10 text-center space-y-3">
        <Clapperboard className="w-8 h-8 mx-auto text-[#D94E28]" />
        <h2 className="font-display text-lg font-bold">No Reels or Seeri Episodes Yet</h2>
        <button
          type="button"
          onClick={() => onOpenAddModal('reel')}
          className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-sm font-semibold cursor-pointer"
        >
          Create First Reel
        </button>
      </div>
    );
  }

  const isLiked = likedPostIds.has(currentReel.id);
  const isFollowing = followingIds.has(currentReel.authorId);
  const isOwner = currentUserId === currentReel.authorId;
  const reelComments = commentsByPost[currentReel.id] || [];

  const targetUser: UserProfile =
    suggestedUsers.find((u) => u.uid === currentReel.authorId) || {
      uid: currentReel.authorId,
      displayName: currentReel.authorName,
      handle: currentReel.authorHandle,
      bio: '',
      location: currentReel.location,
      avatarUrl: currentReel.authorAvatar,
      coverAccent: '#D94E28',
      followersCount: 1,
      followingCount: 1,
      postsCount: 1,
      visibility: 'public',
    };

  const handleToggleAudio = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && typeof window !== 'undefined' && 'AudioContext' in window) {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch {
        // AudioContext optional
      }
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) onToggleLikePost(currentReel);
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 650);
  };

  const handleShare = () => {
    onSharePost(currentReel);
    setJustShared(true);
    setTimeout(() => setJustShared(false), 1800);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setCommentText('');
    await onAddComment(currentReel, trimmed);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F3EF]">
            Interactive Reels, Videos &amp; Seeri
          </h1>
          <p className="text-sm text-[#6A665F] dark:text-[#9A958C]">
            Double-tap frames to like, scrub playback, follow creators, and browse Seeri episodes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAddModal('reel')}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Reel / Seeri</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Vertical Interactive Player */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="relative w-full max-w-[440px] h-[640px] sm:h-[700px] rounded-3xl overflow-hidden bg-[#141413] border border-[#2A2926] shadow-xl select-none">
            <div
              onClick={() => setIsPlaying((p) => !p)}
              onDoubleClick={handleDoubleTap}
              className="w-full h-full cursor-pointer overflow-hidden"
            >
              <SafeImage
                src={currentReel.mediaUrl}
                alt={currentReel.caption}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  isPlaying ? 'animate-kenburns' : ''
                }`}
              />
            </div>

            {/* Top Controls & Progress */}
            <div className="absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/70 via-black/30 to-transparent space-y-3 pointer-events-none">
              <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full bg-[#D94E28] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-white pointer-events-auto">
                <span className="text-xs font-semibold tracking-tight">
                  {currentReel.seriesTitle || (currentReel.kind === 'seeri' ? 'Sultagram Seeri' : 'Sultagram Reel')}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
                    className="min-h-[38px] min-w-[38px] rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    aria-label={isMuted ? 'Unmute reel' : 'Mute reel'}
                    className="min-h-[38px] min-w-[38px] rounded-full bg-black/50 hover:bg-black/75 flex items-center justify-center cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Heart Burst */}
            {heartBurst && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Heart className="w-24 h-24 text-white fill-[#D94E28] animate-ping" />
              </div>
            )}

            {/* Right Action Rail */}
            <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-3 text-white">
              <button
                type="button"
                onClick={() => onToggleLikePost(currentReel)}
                className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer"
              >
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
                    isLiked ? 'bg-[#D94E28] text-white' : 'bg-black/45 hover:bg-black/70'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-white' : ''}`} />
                </span>
                <span className="font-mono-num text-xs font-semibold">{currentReel.likesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => document.getElementById('reel-comment-input')?.focus()}
                className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer"
              >
                <span className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <span className="font-mono-num text-xs font-semibold">
                  {reelComments.length || currentReel.commentsCount}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer"
              >
                <span className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md flex items-center justify-center">
                  {justShared ? <Check className="w-5 h-5 text-[#4DB6AC]" /> : <Share2 className="w-5 h-5" />}
                </span>
                <span className="font-mono-num text-xs font-semibold">
                  {justShared ? 'Sent' : currentReel.sharesCount}
                </span>
              </button>

              <div className="flex flex-col gap-1.5 pt-2">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => {
                    setActiveIndex((i) => Math.max(0, i - 1));
                    setProgress(0);
                  }}
                  aria-label="Previous reel"
                  className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  disabled={activeIndex === activeList.length - 1}
                  onClick={() => {
                    setActiveIndex((i) => Math.min(activeList.length - 1, i + 1));
                    setProgress(0);
                  }}
                  aria-label="Next reel"
                  className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Bottom Creator Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-5 pr-16 bg-gradient-to-t from-black/90 via-black/55 to-transparent text-white space-y-2.5">
              <div className="flex items-center gap-3 flex-wrap">
                <SafeImage
                  src={currentReel.authorAvatar}
                  alt={currentReel.authorName}
                  className="w-10 h-10 rounded-full object-cover border border-white/40"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{currentReel.authorName}</div>
                  <div className="flex items-center gap-1.5 text-xs text-white/80">
                    <MapPin className="w-3 h-3" />
                    <span>{currentReel.location}</span>
                  </div>
                </div>
                {!isOwner && (
                  <button
                    type="button"
                    onClick={() => onToggleFollow(targetUser)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      isFollowing
                        ? 'bg-white/20 text-white'
                        : 'bg-[#D94E28] text-white hover:bg-[#BF411F]'
                    }`}
                  >
                    {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    <span>{isFollowing ? 'Following' : 'Follow'}</span>
                  </button>
                )}
              </div>

              <p className="text-sm text-white/95 line-clamp-2 leading-relaxed">
                {currentReel.caption}
              </p>

              {/* Scrubber */}
              <input
                type="range"
                aria-label="Reel playback scrubber"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full accent-[#D94E28] h-1.5 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Panel: Episode Queue & Comments */}
        <div className="lg:col-span-5 space-y-5">
          {/* Seeri & Reels Episode Switcher */}
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF]">
                Up Next · Reels &amp; Seeri
              </h2>
              <span className="font-mono-num text-xs text-[#7A756E] dark:text-[#9A958C]">
                {activeIndex + 1} / {activeList.length}
              </span>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {activeList.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setProgress(0);
                      setIsPlaying(true);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#D94E28] bg-[#FFF5F2] dark:bg-[#291A16]'
                        : 'border-[#E7E5E1] dark:border-[#2A2926] hover:bg-[#FAF9F7] dark:hover:bg-[#22211E]'
                    }`}
                  >
                    <SafeImage
                      src={item.mediaUrl}
                      alt={item.caption}
                      className="w-12 h-16 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#D94E28] truncate">
                        {item.seriesTitle || item.kind.toUpperCase()}
                      </div>
                      <div className="text-sm font-semibold text-[#141413] dark:text-[#F5F3EF] truncate">
                        {item.authorName} · {item.location}
                      </div>
                      <p className="text-xs text-[#6A665F] dark:text-[#9A958C] truncate">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comments Thread */}
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF]">
              Comments ({reelComments.length})
            </h2>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {reelComments.length === 0 ? (
                <p className="text-xs text-[#7A756E] dark:text-[#9A958C]">
                  Be the first to comment on this {currentReel.kind}.
                </p>
              ) : (
                reelComments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <SafeImage
                      src={c.authorAvatar}
                      alt={c.authorName}
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-semibold text-[#141413] dark:text-[#F5F3EF]">
                          {c.authorName}
                        </span>
                        <span className="text-[11px] text-[#7A756E] dark:text-[#9A958C]">
                          {c.createdAtLabel || 'Just now'}
                        </span>
                      </div>
                      <p className="text-sm text-[#3F3D39] dark:text-[#D5D1C8] break-words">
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
              <input
                id="reel-comment-input"
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment on this reel..."
                maxLength={400}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm text-[#141413] dark:text-[#F5F3EF] focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
              />
              <button
                type="submit"
                aria-label="Post reel comment"
                className="min-h-[42px] min-w-[42px] px-3.5 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
