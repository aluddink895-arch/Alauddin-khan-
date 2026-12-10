import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  Plus,
  Send,
  Share2,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Post, PostComment, PostKind, Story, UserProfile } from '../types';
import { SafeImage } from './SafeImage';

interface FeedViewProps {
  posts: Post[];
  stories: Story[];
  commentsByPost: Record<string, PostComment[]>;
  likedPostIds: Set<string>;
  followingIds: Set<string>;
  savedMemoryIds: Set<string>;
  suggestedUsers: UserProfile[];
  currentUserId: string | null;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  onToggleLikePost: (post: Post) => void;
  onAddComment: (post: Post, text: string) => Promise<void>;
  onSharePost: (post: Post) => void;
  onToggleFollow: (target: UserProfile) => void;
  onToggleMemory: (post: Post) => void;
  onLikeStory: (story: Story) => void;
  onOpenAddModal: (defaultMode?: 'photo' | 'reel' | 'video' | 'seeri' | 'story') => void;
  onOpenInstallModal: () => void;
  onOpenReelsAt: (postId: string) => void;
  onOpenMarketplace: () => void;
}

const KIND_TABS: { id: 'all' | PostKind; label: string }[] = [
  { id: 'all', label: 'All Feed' },
  { id: 'photo', label: 'Photos' },
  { id: 'video', label: 'Videos' },
  { id: 'reel', label: 'Reels' },
  { id: 'seeri', label: 'Seeri' },
];

export const FeedView: React.FC<FeedViewProps> = ({
  posts,
  stories,
  commentsByPost,
  likedPostIds,
  followingIds,
  savedMemoryIds,
  suggestedUsers,
  currentUserId,
  selectedLocation,
  onSelectLocation,
  onToggleLikePost,
  onAddComment,
  onSharePost,
  onToggleFollow,
  onToggleMemory,
  onLikeStory,
  onOpenAddModal,
  onOpenInstallModal,
  onOpenReelsAt,
  onOpenMarketplace,
}) => {
  const [kindFilter, setKindFilter] = useState<'all' | PostKind>('all');
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [doubleTapHeartId, setDoubleTapHeartId] = useState<string | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [sharedNoticeId, setSharedNoticeId] = useState<string | null>(null);

  const availableLocations = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => {
      counts.set(p.location, (counts.get(p.location) || 0) + 1);
    });
    return Array.from(counts.entries());
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchesKind = kindFilter === 'all' || p.kind === kindFilter;
      const matchesLocation = selectedLocation === 'All' || p.location === selectedLocation;
      return matchesKind && matchesLocation;
    });
  }, [posts, kindFilter, selectedLocation]);

  const toggleCommentsDrawer = (postId: string) => {
    setExpandedComments((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const handleCommentSubmit = async (e: React.FormEvent, post: Post) => {
    e.preventDefault();
    const text = (commentDrafts[post.id] || '').trim();
    if (!text) return;
    setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
    await onAddComment(post, text);
  };

  const handleDoubleTap = (post: Post) => {
    if (!likedPostIds.has(post.id)) {
      onToggleLikePost(post);
    }
    setDoubleTapHeartId(post.id);
    setTimeout(() => setDoubleTapHeartId((cur) => (cur === post.id ? null : cur)), 650);
  };

  const handleShare = (post: Post) => {
    onSharePost(post);
    setSharedNoticeId(post.id);
    setTimeout(() => setSharedNoticeId((cur) => (cur === post.id ? null : cur)), 1800);
  };

  const activeStory = activeStoryIndex !== null ? stories[activeStoryIndex] ?? null : null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F5F3EF] [text-wrap:balance]">
            Welcome to Sultagram
          </h1>
          <p className="text-sm sm:text-base text-[#57544F] dark:text-[#A8A49C] leading-relaxed">
            Explore location-based photos, interactive Reels and Seeri episodes, local Marketplace craft with Google Pay, and your shared Memories.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAddModal('story')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-sm font-medium text-[#141413] dark:text-[#F5F3EF] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D94E28]" />
            <span>Add to Storey</span>
          </button>
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-sm font-semibold hover:opacity-90 inline-flex items-center gap-2 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Get Sultagram App</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Feed Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Stories Strip ("Add to Storey") */}
          <section
            aria-label="Stories"
            className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-4"
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F5F3EF]">
                Stories &amp; Moments
              </h2>
              <span className="text-xs text-[#7A756E] dark:text-[#9A958C] font-mono-num">
                {stories.length} active
              </span>
            </div>

            <div className="flex items-start gap-4 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => onOpenAddModal('story')}
                className="flex flex-col items-center gap-1.5 shrink-0 w-[72px] group cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#D94E28] bg-[#FFF5F2] dark:bg-[#291A16] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Plus className="w-6 h-6 text-[#D94E28]" />
                </div>
                <span className="text-xs font-medium text-[#141413] dark:text-[#F5F3EF] truncate w-full text-center">
                  Add Storey
                </span>
              </button>

              {stories.map((story, idx) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStoryIndex(idx)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[72px] group cursor-pointer"
                >
                  <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#D94E28] to-[#F59E0B] group-hover:scale-105 transition-transform">
                    <div className="p-[2px] rounded-full bg-white dark:bg-[#191917]">
                      <SafeImage
                        src={story.mediaUrl}
                        alt={story.authorName}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                    </div>
                  </div>
                  <span className="text-xs text-[#57544F] dark:text-[#B5B0A6] truncate w-full text-center">
                    {story.authorName.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Feed Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter feed by media type"
              className="flex items-center gap-1 p-1 bg-[#EFECE6] dark:bg-[#1F1E1C] rounded-xl overflow-x-auto no-scrollbar"
            >
              {KIND_TABS.map((tab) => {
                const active = kindFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setKindFilter(tab.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#2C2A27] text-[#141413] dark:text-[#F5F3EF] shadow-xs'
                        : 'text-[#6A665F] dark:text-[#9A958C] hover:text-[#141413] dark:hover:text-[#F5F3EF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <MapPin className="w-4 h-4 text-[#D94E28] shrink-0" />
              <select
                aria-label="Filter by location"
                value={selectedLocation}
                onChange={(e) => onSelectLocation(e.target.value)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] text-xs sm:text-sm text-[#141413] dark:text-[#F5F3EF] focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
              >
                <option value="All">All Locations</option>
                {availableLocations.map(([loc]) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Posts Feed */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-10 text-center space-y-3">
              <p className="font-display text-base font-semibold text-[#141413] dark:text-[#F5F3EF]">
                No posts match this filter yet
              </p>
              <p className="text-sm text-[#6A665F] dark:text-[#9A958C]">
                Switch locations or capture a new photo, reel, or Seeri episode from this city.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setKindFilter('all');
                    onSelectLocation('All');
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-sm font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAddModal('photo')}
                  className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-sm font-semibold cursor-pointer"
                >
                  Add Post
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredPosts.map((post) => {
                const isLiked = likedPostIds.has(post.id);
                const isFollowing = followingIds.has(post.authorId);
                const isSavedMemory = savedMemoryIds.has(post.id) || post.isMemory;
                const postComments = commentsByPost[post.id] || [];
                const commentsOpen = expandedComments.has(post.id);
                const isOwner = currentUserId === post.authorId;
                const authorTarget: UserProfile =
                  suggestedUsers.find((u) => u.uid === post.authorId) || {
                    uid: post.authorId,
                    displayName: post.authorName,
                    handle: post.authorHandle,
                    bio: '',
                    location: post.location,
                    avatarUrl: post.authorAvatar,
                    coverAccent: '#D94E28',
                    followersCount: 1,
                    followingCount: 1,
                    postsCount: 1,
                    visibility: 'public',
                  };

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] overflow-hidden"
                  >
                    {/* Post Header */}
                    <div className="p-4 sm:px-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <SafeImage
                          src={post.authorAvatar}
                          alt={post.authorName}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E7E5E1] dark:border-[#2A2926]"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#141413] dark:text-[#F5F3EF] truncate">
                            <span className="truncate">{post.authorName}</span>
                            <span className="text-xs font-normal text-[#7A756E] dark:text-[#9A958C]">
                              @{post.authorHandle}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#6A665F] dark:text-[#9A958C] truncate">
                            <button
                              type="button"
                              onClick={() => onSelectLocation(post.location)}
                              className="inline-flex items-center gap-1 hover:text-[#D94E28] transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{post.location}</span>
                            </button>
                            <span aria-hidden="true">·</span>
                            <span>{post.createdAtLabel || 'Just now'}</span>
                            {(post.kind === 'reel' || post.kind === 'seeri' || post.kind === 'video') && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="capitalize font-medium text-[#D94E28]">
                                  {post.kind === 'seeri' ? post.seriesTitle || 'Seeri' : post.kind}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {!isOwner && (
                        <button
                          type="button"
                          onClick={() => onToggleFollow(authorTarget)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isFollowing
                              ? 'bg-[#EFECE6] dark:bg-[#262522] text-[#141413] dark:text-[#F5F3EF]'
                              : 'bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] hover:opacity-90'
                          }`}
                        >
                          {isFollowing ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Media Frame */}
                    <div
                      onDoubleClick={() => handleDoubleTap(post)}
                      className="relative bg-[#F3F1ED] dark:bg-[#111110] cursor-pointer select-none overflow-hidden"
                    >
                      <SafeImage
                        src={post.mediaUrl}
                        alt={post.caption}
                        className={`w-full object-cover ${
                          post.aspectRatio === '9:16'
                            ? 'max-h-[540px] aspect-[4/5]'
                            : 'max-h-[480px] aspect-[4/3]'
                        }`}
                      />

                      {(post.kind === 'reel' || post.kind === 'seeri' || post.kind === 'video') && (
                        <button
                          type="button"
                          onClick={() => onOpenReelsAt(post.id)}
                          aria-label="Open in interactive Reels player"
                          className="absolute bottom-3 right-3 min-h-[40px] px-3.5 py-2 rounded-xl bg-black/75 backdrop-blur-sm text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/90 transition-colors cursor-pointer"
                        >
                          <Clapperboard className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{post.kind === 'seeri' ? 'Watch Seeri' : 'Play Interactive'}</span>
                        </button>
                      )}

                      {doubleTapHeartId === post.id && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <Heart className="w-20 h-20 text-white fill-[#D94E28] drop-shadow-xl animate-ping" />
                        </div>
                      )}
                    </div>

                    {/* Action Bar & Caption */}
                    <div className="p-4 sm:px-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleLikePost(post)}
                            className={`min-h-[42px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${
                              isLiked
                                ? 'text-[#D94E28] bg-[#FFF5F2] dark:bg-[#2A1A16]'
                                : 'text-[#57544F] dark:text-[#B5B0A6] hover:bg-[#F3F1ED] dark:hover:bg-[#242320]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#D94E28]' : ''}`} />
                            <span className="font-mono-num">{post.likesCount}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleCommentsDrawer(post.id)}
                            className="min-h-[42px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm font-medium text-[#57544F] dark:text-[#B5B0A6] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span className="font-mono-num">{postComments.length || post.commentsCount}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShare(post)}
                            className="min-h-[42px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-sm font-medium text-[#57544F] dark:text-[#B5B0A6] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer"
                          >
                            {sharedNoticeId === post.id ? (
                              <>
                                <Check className="w-4 h-4 text-[#0F766E]" />
                                <span className="text-xs text-[#0F766E]">Shared</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-4 h-4" />
                                <span className="font-mono-num">{post.sharesCount}</span>
                                <span className="hidden sm:inline text-xs">Shere</span>
                              </>
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMemory(post)}
                          aria-label="Save to Memories"
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            isSavedMemory
                              ? 'text-[#0F766E] bg-[#EEF7F6] dark:bg-[#152927]'
                              : 'text-[#6A665F] dark:text-[#9A958C] hover:bg-[#F3F1ED] dark:hover:bg-[#242320]'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSavedMemory ? 'fill-[#0F766E]' : ''}`} />
                          <span>{isSavedMemory ? 'In Memory' : 'Memory'}</span>
                        </button>
                      </div>

                      <p className="text-sm text-[#141413] dark:text-[#F5F3EF] leading-relaxed">
                        <span className="font-semibold mr-2">{post.authorName}</span>
                        {post.caption}
                      </p>

                      {post.isMemory && post.memoryDateLabel && (
                        <div className="flex items-center gap-1.5 text-xs text-[#0F766E] dark:text-[#4DB6AC] font-medium">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Memory · {post.memoryDateLabel}</span>
                        </div>
                      )}

                      {/* Comments Drawer */}
                      {commentsOpen && (
                        <div className="pt-3 border-t border-[#E7E5E1] dark:border-[#2A2926] space-y-3">
                          {postComments.length === 0 ? (
                            <p className="text-xs text-[#7A756E] dark:text-[#9A958C]">
                              No comments yet. Start the conversation below.
                            </p>
                          ) : (
                            <ul className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                              {postComments.map((c) => (
                                <li key={c.id} className="flex items-start gap-2.5 text-sm">
                                  <SafeImage
                                    src={c.authorAvatar}
                                    alt={c.authorName}
                                    className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline gap-2">
                                      <span className="font-semibold text-xs text-[#141413] dark:text-[#F5F3EF]">
                                        {c.authorName}
                                      </span>
                                      <span className="text-[11px] text-[#7A756E] dark:text-[#9A958C]">
                                        {c.createdAtLabel || 'Just now'}
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#3F3D39] dark:text-[#D5D1C8] break-words">
                                      {c.text}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}

                          <form
                            onSubmit={(e) => handleCommentSubmit(e, post)}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                              }
                              placeholder="Write a comment..."
                              maxLength={400}
                              className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm text-[#141413] dark:text-[#F5F3EF] placeholder:text-[#8E887F] focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
                            />
                            <button
                              type="submit"
                              aria-label="Send comment"
                              className="min-h-[42px] min-w-[42px] px-3 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Discovery Rail (Desktop) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Location Explorer */}
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF]">
                Explore by Location
              </h3>
              {selectedLocation !== 'All' && (
                <button
                  type="button"
                  onClick={() => onSelectLocation('All')}
                  className="text-xs font-medium text-[#D94E28] hover:underline cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="divide-y divide-[#EFECE6] dark:divide-[#262522]">
              {availableLocations.map(([loc, count]) => {
                const isSelected = selectedLocation === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => onSelectLocation(isSelected ? 'All' : loc)}
                    className={`w-full min-h-[44px] py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#D94E28] font-semibold'
                        : 'text-[#3F3D39] dark:text-[#D5D1C8] hover:text-[#D94E28]'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm truncate">
                      <MapPin className="w-4 h-4 shrink-0 opacity-75" />
                      <span className="truncate">{loc}</span>
                    </span>
                    <span className="font-mono-num text-xs text-[#7A756E] dark:text-[#9A958C]">
                      {count} posts
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Friends to Follow */}
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-4">
            <h3 className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF]">
              Creators &amp; Friends
            </h3>
            <div className="space-y-3.5">
              {suggestedUsers.slice(0, 4).map((friend) => {
                const isFollowing = followingIds.has(friend.uid);
                return (
                  <div key={friend.uid} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SafeImage
                        src={friend.avatarUrl}
                        alt={friend.displayName}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141413] dark:text-[#F5F3EF] truncate">
                          {friend.displayName}
                        </div>
                        <div className="text-xs text-[#7A756E] dark:text-[#9A958C] truncate">
                          {friend.location}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(friend)}
                      className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isFollowing
                          ? 'bg-[#EFECE6] dark:bg-[#262522] text-[#141413] dark:text-[#F5F3EF]'
                          : 'bg-[#D94E28] text-white hover:bg-[#BF411F]'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Marketplace & App Promo Card */}
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF]">
              Marketplace with Google Pay
            </h3>
            <p className="text-xs text-[#6A665F] dark:text-[#9A958C] leading-relaxed">
              Browse artisan ceramics, camera bags, and signed prints from local creators with instant Google Pay checkout and verified reviews.
            </p>
            <button
              type="button"
              onClick={onOpenMarketplace}
              className="w-full min-h-[42px] px-4 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] text-sm font-semibold text-[#141413] dark:text-[#F5F3EF] transition-colors cursor-pointer"
            >
              Open Marketplace
            </button>
          </div>
        </aside>
      </div>

      {/* Story Viewer Modal */}
      {activeStory && activeStoryIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Story viewer"
        >
          <div className="relative w-full max-w-md rounded-3xl overflow-hidden bg-[#141413] border border-white/15 shadow-2xl">
            {/* Progress indicator */}
            <div className="absolute top-3 left-3 right-3 z-20 flex gap-1.5">
              {stories.map((s, idx) => (
                <div
                  key={s.id}
                  className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full bg-white transition-all ${
                      idx <= activeStoryIndex ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-7 left-4 right-4 z-20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <SafeImage
                  src={activeStory.authorAvatar}
                  alt={activeStory.authorName}
                  className="w-9 h-9 rounded-full object-cover border border-white/40"
                />
                <div className="min-w-0 text-white">
                  <div className="text-sm font-semibold truncate">{activeStory.authorName}</div>
                  <div className="text-xs text-white/75 truncate">
                    {activeStory.location} · {activeStory.createdAtLabel || 'Now'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStoryIndex(null)}
                aria-label="Close story"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/70 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SafeImage
              src={activeStory.mediaUrl}
              alt={activeStory.caption}
              className="w-full h-[560px] object-cover"
            />

            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white space-y-3">
              <p className="text-sm leading-relaxed">{activeStory.caption}</p>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onLikeStory(activeStory)}
                  className="min-h-[40px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-[#D94E28] text-[#D94E28]" />
                  <span className="font-mono-num">{activeStory.likesCount} Likes</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStoryIndex === 0}
                    onClick={() => setActiveStoryIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
                    aria-label="Previous story"
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStoryIndex((i) =>
                        i !== null && i < stories.length - 1 ? i + 1 : null
                      )
                    }
                    aria-label="Next story"
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
