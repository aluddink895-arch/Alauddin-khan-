import React, { useMemo, useState } from 'react';
import {
  Check,
  Clapperboard,
  CreditCard,
  Edit3,
  Grid,
  LogIn,
  LogOut,
  MapPin,
  Play,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AVATAR_PRESETS } from '../data/starterData';
import { MarketplaceOrder, Post, UserProfile } from '../types';
import { SafeImage } from './SafeImage';

interface ProfileViewProps {
  profile: UserProfile;
  isSignedIn: boolean;
  posts: Post[];
  followingUsers: UserProfile[];
  savedMemoryIds: Set<string>;
  orders: MarketplaceOrder[];
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  onOpenReelsAt: (postId: string) => void;
  onOpenInstallModal: () => void;
  onOpenAddModal: (defaultMode?: 'photo' | 'reel' | 'video' | 'seeri' | 'story') => void;
}

type ProfileTab = 'photos' | 'reels' | 'friends' | 'memory';

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isSignedIn,
  posts,
  followingUsers,
  savedMemoryIds,
  orders,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onOpenReelsAt,
  onOpenInstallModal,
  onOpenAddModal,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('photos');
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [saving, setSaving] = useState(false);

  const openEditor = () => {
    setDisplayName(profile.displayName);
    setHandle(profile.handle);
    setBio(profile.bio);
    setLocation(profile.location);
    setAvatarUrl(profile.avatarUrl);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        displayName: displayName.trim() || profile.displayName,
        handle: handle.trim().replace(/[^a-zA-Z0-9_.]/g, '') || profile.handle,
        bio: bio.trim(),
        location: location.trim() || profile.location,
        avatarUrl,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const allPhotos = useMemo(
    () => posts.filter((p) => p.authorId === profile.uid || p.kind === 'photo'),
    [posts, profile.uid]
  );

  const reelsAndVideos = useMemo(
    () => posts.filter((p) => p.kind === 'reel' || p.kind === 'video' || p.kind === 'seeri'),
    [posts]
  );

  const memories = useMemo(
    () => posts.filter((p) => p.isMemory || savedMemoryIds.has(p.id)),
    [posts, savedMemoryIds]
  );

  return (
    <div className="space-y-6">
      {/* Profile Hero Card */}
      <section className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <SafeImage
              src={profile.avatarUrl}
              alt={profile.displayName}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-[#D94E28] shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F3EF]">
                  {profile.displayName}
                </h1>
                <span className="text-sm text-[#7A756E] dark:text-[#9A958C]">
                  @{profile.handle}
                </span>
              </div>
              <p className="text-sm text-[#57544F] dark:text-[#B5B0A6] max-w-xl leading-relaxed">
                {profile.bio}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#6A665F] dark:text-[#9A958C] pt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D94E28]" />
                  {profile.location}
                </span>
                <span className="font-mono-num">
                  <strong className="text-[#141413] dark:text-[#F5F3EF]">{allPhotos.length}</strong> photos
                </span>
                <span className="font-mono-num">
                  <strong className="text-[#141413] dark:text-[#F5F3EF]">{profile.followersCount}</strong> followers
                </span>
                <span className="font-mono-num">
                  <strong className="text-[#141413] dark:text-[#F5F3EF]">{followingUsers.length}</strong> friends
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openEditor}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-sm font-semibold text-[#141413] dark:text-[#F5F3EF] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] inline-flex items-center gap-2 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>

            {isSignedIn ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-sm font-medium text-[#6A665F] dark:text-[#9A958C] hover:text-[#141413] dark:hover:text-[#F5F3EF] inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile Content Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div
          role="tablist"
          aria-label="Profile sections"
          className="flex items-center gap-1 p-1 bg-[#EFECE6] dark:bg-[#1F1E1C] rounded-xl overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'photos', label: 'All Photos', Icon: Grid },
              { id: 'reels', label: 'Reels', Icon: Clapperboard },
              { id: 'friends', label: 'Friends', Icon: Users },
              { id: 'memory', label: 'Memory', Icon: Sparkles },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2C2A27] text-[#141413] dark:text-[#F5F3EF] shadow-xs'
                    : 'text-[#6A665F] dark:text-[#9A958C]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenInstallModal}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Install Sultagram App</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {activeTab === 'photos' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {allPhotos.map((p) => (
                <div
                  key={p.id}
                  className="group relative aspect-square rounded-2xl overflow-hidden border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917]"
                >
                  <SafeImage
                    src={p.mediaUrl}
                    alt={p.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent text-white text-xs truncate">
                    {p.location}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reels' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {reelsAndVideos.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => onOpenReelsAt(reel.id)}
                  className="group relative aspect-[9/16] rounded-2xl overflow-hidden border border-[#E7E5E1] dark:border-[#2A2926] bg-[#141413] text-left cursor-pointer"
                >
                  <SafeImage
                    src={reel.mediaUrl}
                    alt={reel.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 to-transparent text-white space-y-1">
                    <div className="text-xs font-bold text-[#F59E0B] truncate">
                      {reel.seriesTitle || reel.kind.toUpperCase()}
                    </div>
                    <div className="text-xs truncate">{reel.location}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] divide-y divide-[#EFECE6] dark:divide-[#262522]">
              {followingUsers.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#6A665F]">
                  You haven’t followed any friends yet. Visit the Friends tab to connect!
                </div>
              ) : (
                followingUsers.map((f) => (
                  <div key={f.uid} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={f.avatarUrl}
                        alt={f.displayName}
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{f.displayName}</div>
                        <div className="text-xs text-[#6A665F] dark:text-[#9A958C] truncate">
                          @{f.handle} · {f.location}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Following
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'memory' && (
            <div className="space-y-4">
              {memories.length === 0 ? (
                <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-8 text-center space-y-3">
                  <Sparkles className="w-7 h-7 mx-auto text-[#0F766E]" />
                  <p className="text-sm text-[#6A665F]">
                    Save posts to Memory from your feed or upload a new photo with Memory enabled.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAddModal('photo')}
                    className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-xs font-semibold cursor-pointer"
                  >
                    Create Memory Post
                  </button>
                </div>
              ) : (
                memories.map((mem) => (
                  <div
                    key={mem.id}
                    className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <SafeImage
                      src={mem.mediaUrl}
                      alt={mem.caption}
                      className="w-full sm:w-44 h-36 rounded-xl object-cover shrink-0"
                    />
                    <div className="space-y-2 flex-1">
                      <div className="text-xs font-semibold text-[#0F766E] dark:text-[#4DB6AC] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{mem.memoryDateLabel || 'Saved Memory'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mem.location}</span>
                      </div>
                      <p className="text-sm text-[#141413] dark:text-[#F5F3EF] leading-relaxed">
                        {mem.caption}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Google Pay Order Receipts & App Status */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-5 space-y-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              <CreditCard className="w-4 h-4 text-[#0F766E]" />
              <span>Google Pay Receipts</span>
            </div>
            {orders.length === 0 ? (
              <p className="text-xs text-[#6A665F] dark:text-[#9A958C]">
                Marketplace purchases made with Google Pay appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 rounded-xl bg-[#FAF9F7] dark:bg-[#111110] border border-[#E7E5E1] dark:border-[#262522] text-xs space-y-1"
                  >
                    <div className="font-semibold text-[#141413] dark:text-[#F5F3EF] truncate">
                      {ord.itemTitle}
                    </div>
                    <div className="flex items-center justify-between text-[#6A665F]">
                      <span>{ord.paymentMethod}</span>
                      <span className="font-mono-num font-bold text-[#0F766E]">
                        ${ord.amountUsd}.00
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]">
                Edit Profile
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                aria-label="Close edit profile"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#57544F] dark:text-[#B5B0A6]">
                Choose Avatar
              </label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {AVATAR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarUrl(preset)}
                    className={`rounded-full p-0.5 border-2 cursor-pointer ${
                      avatarUrl === preset ? 'border-[#D94E28]' : 'border-transparent'
                    }`}
                  >
                    <SafeImage src={preset} alt={`Avatar preset ${idx + 1}`} className="w-11 h-11 rounded-full" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Display Name</label>
              <input
                type="text"
                required
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Handle</label>
              <input
                type="text"
                required
                maxLength={40}
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Location</label>
              <input
                type="text"
                required
                maxLength={80}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Bio</label>
              <textarea
                rows={3}
                maxLength={240}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[46px] rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving Profile...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
