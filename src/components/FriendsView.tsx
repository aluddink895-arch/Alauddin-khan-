import React, { useMemo, useState } from 'react';
import { MapPin, Search, UserCheck, UserPlus, Users } from 'lucide-react';
import { Post, UserProfile } from '../types';
import { SafeImage } from './SafeImage';

interface FriendsViewProps {
  users: UserProfile[];
  posts: Post[];
  followingIds: Set<string>;
  currentUserId: string | null;
  onToggleFollow: (target: UserProfile) => void;
  onSelectLocationAndGoFeed: (loc: string) => void;
}

export const FriendsView: React.FC<FriendsViewProps> = ({
  users,
  posts,
  followingIds,
  currentUserId,
  onToggleFollow,
  onSelectLocationAndGoFeed,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'following' | 'discover'>('all');
  const [selectedFriend, setSelectedFriend] = useState<UserProfile | null>(null);

  const visibleUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (u.uid === currentUserId) return false;
      const isFollowing = followingIds.has(u.uid);
      if (tab === 'following' && !isFollowing) return false;
      if (tab === 'discover' && isFollowing) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q)
      );
    });
  }, [users, currentUserId, followingIds, tab, searchQuery]);

  const activeFriend = selectedFriend || visibleUsers[0] || null;

  const friendPosts = useMemo(() => {
    if (!activeFriend) return [];
    return posts.filter((p) => p.authorId === activeFriend.uid);
  }, [posts, activeFriend]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F3EF]">
            Friends &amp; Creators
          </h1>
          <p className="text-sm text-[#6A665F] dark:text-[#9A958C]">
            Follow photographers, Seeri directors, and local Marketplace makers across cities.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFECE6] dark:bg-[#1F1E1C] rounded-xl self-start">
          {(
            [
              { id: 'all', label: 'All Creators' },
              { id: 'following', label: `Following (${followingIds.size})` },
              { id: 'discover', label: 'Discover' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-white dark:bg-[#2C2A27] text-[#141413] dark:text-[#F5F3EF] shadow-xs'
                  : 'text-[#6A665F] dark:text-[#9A958C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#7A756E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search friends by name, handle, or city..."
          className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] text-sm text-[#141413] dark:text-[#F5F3EF] focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Friends List */}
        <div className="lg:col-span-7 space-y-3">
          {visibleUsers.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-8 text-center space-y-2">
              <Users className="w-7 h-7 mx-auto text-[#7A756E]" />
              <p className="text-sm font-medium text-[#141413] dark:text-[#F5F3EF]">
                No matching creators found
              </p>
              <p className="text-xs text-[#6A665F] dark:text-[#9A958C]">
                Try clearing your search or switching to All Creators.
              </p>
            </div>
          ) : (
            visibleUsers.map((friend) => {
              const isFollowing = followingIds.has(friend.uid);
              const isSelected = activeFriend?.uid === friend.uid;
              return (
                <div
                  key={friend.uid}
                  onClick={() => setSelectedFriend(friend)}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D94E28] bg-[#FFF5F2] dark:bg-[#291A16]'
                      : 'border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] hover:bg-[#FAF9F7] dark:hover:bg-[#22211E]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SafeImage
                      src={friend.avatarUrl}
                      alt={friend.displayName}
                      className="w-12 h-12 rounded-full object-cover shrink-0 border border-[#E7E5E1] dark:border-[#2A2926]"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#141413] dark:text-[#F5F3EF] truncate">
                          {friend.displayName}
                        </span>
                        <span className="text-xs text-[#7A756E] dark:text-[#9A958C] truncate">
                          @{friend.handle}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#6A665F] dark:text-[#9A958C]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {friend.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{friend.followersCount} followers</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFollow(friend);
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isFollowing
                        ? 'bg-[#EFECE6] dark:bg-[#262522] text-[#141413] dark:text-[#F5F3EF]'
                        : 'bg-[#D94E28] hover:bg-[#BF411F] text-white'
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
                </div>
              );
            })
          )}
        </div>

        {/* Selected Friend Spotlight */}
        <div className="lg:col-span-5">
          {activeFriend && (
            <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-4 lg:sticky lg:top-24">
              <div className="flex items-center gap-3.5">
                <SafeImage
                  src={activeFriend.avatarUrl}
                  alt={activeFriend.displayName}
                  className="w-16 h-16 rounded-full object-cover border border-[#E7E5E1] dark:border-[#2A2926]"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF] truncate">
                    {activeFriend.displayName}
                  </h2>
                  <p className="text-xs text-[#7A756E] dark:text-[#9A958C]">
                    @{activeFriend.handle} · {activeFriend.location}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#57544F] dark:text-[#B5B0A6] leading-relaxed">
                {activeFriend.bio}
              </p>

              <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#E7E5E1] dark:border-[#2A2926] text-center">
                <div>
                  <div className="font-mono-num text-base font-bold">{activeFriend.postsCount}</div>
                  <div className="text-xs text-[#7A756E]">Posts</div>
                </div>
                <div>
                  <div className="font-mono-num text-base font-bold">{activeFriend.followersCount}</div>
                  <div className="text-xs text-[#7A756E]">Followers</div>
                </div>
                <div>
                  <div className="font-mono-num text-base font-bold">{activeFriend.followingCount}</div>
                  <div className="text-xs text-[#7A756E]">Following</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#6A665F] dark:text-[#9A958C]">
                    Recent from {activeFriend.location}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectLocationAndGoFeed(activeFriend.location)}
                    className="text-xs font-semibold text-[#D94E28] hover:underline cursor-pointer"
                  >
                    View City Feed
                  </button>
                </div>

                {friendPosts.length === 0 ? (
                  <p className="text-xs text-[#7A756E]">No public posts loaded yet.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {friendPosts.slice(0, 4).map((p) => (
                      <div key={p.id} className="rounded-xl overflow-hidden border border-[#E7E5E1] dark:border-[#2A2926]">
                        <SafeImage
                          src={p.mediaUrl}
                          alt={p.caption}
                          className="w-full h-28 object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
